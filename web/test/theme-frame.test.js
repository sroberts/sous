import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { readFrame, loadFrame, FRAME } from '../src/lib/frame.js';

// Outpost's newer theme tokens (borders, shadows, the scrim, focus, motion,
// icons) and its frame (Outpost spec §18): each token is taken with Sous's
// own value as the fallback, components draw from Sous's tokens rather
// than literals, and the masthead links home only when the gateway says
// where home is.

const src = new URL('../src/', import.meta.url);
const read = (p) => readFileSync(new URL(p, src), 'utf8');

function sources() {
  const out = [['styles/base.css', read('styles/base.css')], ['App.svelte', read('App.svelte')]];
  for (const dir of ['components/', 'routes/']) {
    for (const f of readdirSync(new URL(dir, src))) {
      if (f.endsWith('.svelte')) out.push([dir + f, read(dir + f)]);
    }
  }
  return out;
}

const ORIGIN = 'https://sous.outpost.example';
const SIGNED_IN = {
  portal: { name: 'Home base', url: 'https://outpost.example/' },
  app: { name: 'sous', title: 'Sous' },
  user: { username: 'alice', name: 'Alice' },
  sign_out: { url: '/.outpost/logout', method: 'POST' },
};

test('every new token is read, each with a fallback where it is used directly', () => {
  const all = read('styles/tokens.css') + sources().map(([, t]) => t).join('\n');
  for (const name of ['border-width', 'shadow-1', 'shadow-2', 'overlay', 'focus-width', 'focus-offset', 'duration-fast', 'duration', 'ease', 'icon-size', 'icon-stroke', 'icon-join', 'icon-cap']) {
    assert.match(all, new RegExp(`var\\(--op-${name},`), `--op-${name} is not read with a fallback`);
  }
  // Outside tokens.css a token is never read bare.
  for (const [file, text] of sources()) {
    for (const m of text.matchAll(/var\(--op-([\w-]+)\)/g)) assert.fail(`${file}: var(--op-${m[1]}) has no fallback`);
  }
});

test('borders are drawn in multiples of the theme’s weight, a box edge never under 1px', () => {
  for (const [file, text] of sources()) {
    for (const m of text.matchAll(/^\s*(border(?:-top|-bottom|-left|-right)?):\s*([^;]+);/gm)) {
      assert.doesNotMatch(m[2], /^[\d.]+px\b/, `${file}: ${m[1]}: ${m[2]}`);
      if (m[1] === 'border' && /var\(--line\)/.test(m[2])) assert.match(m[2], /^max\(var\(--line\)( \* [\d.]+)?, 1px\)/, `${file}: border: ${m[2]}`);
    }
  }
});

test('focus is an outline of the theme’s width and gap', () => {
  for (const [file, text] of sources()) {
    for (const m of text.matchAll(/outline:\s*([^;]+);/g)) {
      if (m[1] === 'none') continue;
      assert.equal(m[1], 'var(--focus-w) solid var(--focus)', `${file}: outline: ${m[1]}`);
    }
    for (const m of text.matchAll(/outline-offset:\s*([^;]+);/g)) assert.equal(m[1], 'var(--focus-gap)', `${file}: outline-offset: ${m[1]}`);
  }
});

test('transitions are timed by the theme', () => {
  for (const [file, text] of sources()) {
    for (const m of text.matchAll(/transition(?:-duration)?:\s*([^;]+);/g)) {
      if (m[1] === '1ms !important') continue; // reduced motion stops the rest
      const bare = m[1].replace(/var\(--op-duration(-fast)?, \d+ms\)/g, '').replace(/\b0s\b/g, '');
      assert.doesNotMatch(bare, /\d+m?s\b/, `${file}: transition: ${m[1]}`);
    }
  }
});

test('a floating layer takes the theme’s surface, rule and shadow, and the scrim is the theme’s', () => {
  const tokens = read('styles/tokens.css');
  assert.match(tokens, /--themed-layer: light-dark\(var\(--op-surface-raised\),/);
  assert.match(tokens, /--themed-layer-edge: max\(var\(--op-border-width\), 1px\) solid/);
  assert.match(tokens, /--layer-shadow: var\(--op-shadow-2, none\);/);
  assert.match(tokens, /--scrim: var\(--op-overlay, /);
  const masthead = read('components/Masthead.svelte');
  assert.match(masthead, /\.menu \{[^}]*background: var\(--layer\);[^}]*border: var\(--layer-edge\);[^}]*box-shadow: var\(--layer-shadow\);/);
});

test('a signed-in frame gives the way home and a same-origin sign-out to post', () => {
  assert.deepEqual(readFrame(SIGNED_IN, ORIGIN), {
    portal: { name: 'Home base', url: 'https://outpost.example/' },
    signOut: '/.outpost/logout',
  });
});

test('with no one signed in, the frame links home and offers no sign-out', () => {
  const f = readFrame({ ...SIGNED_IN, user: null, sign_out: null }, ORIGIN);
  assert.equal(f.portal.url, 'https://outpost.example/');
  assert.equal(f.signOut, null);
});

test('the frame refuses a sign-out on another origin or not posted, and a portal that is not http(s)', () => {
  assert.equal(readFrame({ ...SIGNED_IN, sign_out: { url: 'https://evil.example/logout', method: 'POST' } }, ORIGIN).signOut, null);
  assert.equal(readFrame({ ...SIGNED_IN, sign_out: { url: '/.outpost/logout', method: 'GET' } }, ORIGIN).signOut, null);
  assert.equal(readFrame({ ...SIGNED_IN, portal: { name: 'x', url: 'javascript:alert(1)' } }, ORIGIN).portal, null);
  assert.equal(readFrame({ ...SIGNED_IN, portal: { name: 'x', url: '/relative' } }, ORIGIN).portal, null);
  assert.equal(readFrame({ ...SIGNED_IN, portal: { url: 'https://outpost.example/' } }, ORIGIN).portal.name, 'Outpost');
});

test('without Outpost the frame is empty, so no link home is guessed', async () => {
  const empty = { portal: null, signOut: null };
  assert.deepEqual(readFrame(null, ORIGIN), empty);
  const reply = (status, type, body) => async (url) => {
    assert.equal(url, FRAME);
    return new Response(body, { status, headers: { 'content-type': type } });
  };
  assert.deepEqual(await loadFrame(reply(404, 'text/plain', 'not found'), ORIGIN), empty);
  assert.deepEqual(await loadFrame(reply(200, 'text/html', '<!doctype html>'), ORIGIN), empty);
  assert.deepEqual(await loadFrame(async () => Promise.reject(new TypeError('offline')), ORIGIN), empty);
  const got = await loadFrame(reply(200, 'application/json', JSON.stringify(SIGNED_IN)), ORIGIN);
  assert.equal(got.portal.name, 'Home base');
});

test('the masthead posts sign-out as a form and links home only from the frame', () => {
  const masthead = read('components/Masthead.svelte');
  assert.match(masthead, /<form method="post" action=\{frame\.signOut\}>/);
  assert.match(masthead, /\{#if frame\.portal\}\s*(<!--[\s\S]*?-->\s*)?<a class="home" href=\{frame\.portal\.url\}>/);
});
