import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { fillWorker } from '../build/pwa.js';

// The service worker's copy of the Outpost theme (sw/sw.js, theme()).

const template = readFileSync(new URL('../sw/sw.js', import.meta.url), 'utf8');
const THEME = 'https://sous.test/.outpost/theme.css';

function fakeCaches() {
  const store = new Map();
  const open = async (name) => {
    if (!store.has(name)) store.set(name, new Map());
    const c = store.get(name);
    return {
      match: async (key) => c.get(key),
      put: async (key, res) => void c.set(key, res),
      delete: async (key) => c.delete(key),
      keys: async () => [...c.keys()],
    };
  };
  return { store, api: { open, keys: async () => [...store.keys()], delete: async (n) => store.delete(n), match: async () => undefined } };
}

function worker(caches, fetch) {
  const listeners = {};
  const self = {
    addEventListener: (type, fn) => (listeners[type] = fn),
    location: { origin: 'https://sous.test' },
    skipWaiting: async () => {},
    clients: { claim: async () => {}, matchAll: async () => [] },
  };
  const context = vm.createContext({ self, caches, fetch, URL, Request, Response, Headers, setTimeout, clearTimeout });
  vm.runInContext(fillWorker(template, 'abcdef012345', ['/']), context);
  // Fires a fetch for the theme; resolves to the response and waits out
  // anything the worker keeps doing after answering.
  return async () => {
    let answer;
    const waits = [];
    listeners.fetch({
      request: { method: 'GET', url: THEME, mode: 'no-cors' },
      respondWith: (p) => (answer = p),
      waitUntil: (p) => waits.push(p),
    });
    assert.ok(answer, 'the worker answers the theme itself');
    const res = await answer;
    await Promise.all(waits);
    return res;
  };
}

const css = (body) => Object.defineProperty(new Response(body, { headers: { 'content-type': 'text/css; charset=utf-8' } }), 'type', { value: 'basic' });
const kept = async (fake) => {
  const hit = fake.store.get('sous-theme-v1')?.get('/.outpost/theme.css');
  return hit ? hit.clone().text() : null;
};

test('the theme answers from its last copy and is refreshed behind it', async () => {
  const fake = fakeCaches();
  let body = ':root{--op-bg:#fff}';
  let online = true;
  const get = worker(fake.api, async () => {
    if (!online) throw new TypeError('offline');
    return css(body);
  });

  assert.equal(await (await get()).text(), ':root{--op-bg:#fff}');
  assert.equal(await kept(fake), ':root{--op-bg:#fff}');

  body = ':root{--op-bg:#000}';
  assert.equal(await (await get()).text(), ':root{--op-bg:#fff}', 'the copy answers first');
  assert.equal(await kept(fake), ':root{--op-bg:#000}', 'and the network replaces it');

  online = false;
  assert.equal(await (await get()).text(), ':root{--op-bg:#000}', 'offline, the theme stays');
});

test('a 404 drops the copy, and anything but a stylesheet is never kept', async () => {
  const fake = fakeCaches();
  let next = () => css(':root{--op-bg:#fff}');
  const get = worker(fake.api, async () => next());
  await get();
  assert.ok(await kept(fake));

  next = () => Object.defineProperty(new Response('<html>login</html>', { headers: { 'content-type': 'text/html' } }), 'type', { value: 'basic' });
  await get();
  assert.equal(await kept(fake), ':root{--op-bg:#fff}', 'a page in its place is not kept');

  next = () => new Response('not found', { status: 404 });
  await get();
  assert.equal(await kept(fake), null);
  assert.equal((await get()).status, 404, 'with no copy, the network answers');
});

test('with no copy and no connection the theme fails, and the fallbacks stand', async () => {
  const get = worker(fakeCaches().api, async () => {
    throw new TypeError('offline');
  });
  assert.equal((await get()).type, 'error');
});
