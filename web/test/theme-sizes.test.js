import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

// Sizes from the Outpost theme (Outpost spec §18): tokens.css takes them,
// each with Sous's own value as its fallback, and components size from
// Sous's tokens rather than from literals of their own.

const src = new URL('../src/', import.meta.url);
const tokens = readFileSync(new URL('styles/tokens.css', src), 'utf8');
const SIZE_TOKENS = ['text-base', 'text-sm', 'text-lg', 'text-2xl', 'leading', 'weight-strong', 'space', 'control-height'];

function styles() {
  const out = [];
  for (const dir of ['components/', 'routes/']) {
    for (const f of readdirSync(new URL(dir, src))) {
      if (f.endsWith('.svelte')) out.push([dir + f, readFileSync(new URL(dir + f, src), 'utf8')]);
    }
  }
  return out;
}

test('every size token is taken, with a fallback where it is used directly', () => {
  for (const name of SIZE_TOKENS) {
    assert.match(tokens, new RegExp(`var\\(--op-${name}\\b`), `--op-${name} is not used`);
  }
  // A var(--op-…) with no fallback must sit inside a --themed-* property,
  // which is itself only ever read with a fallback.
  for (const line of tokens.split('\n')) {
    for (const m of line.matchAll(/var\(--op-([\w-]+)\)/g)) {
      assert.match(line, /^\s*--themed-[\w-]+:/, `--op-${m[1]} without a fallback outside a --themed-* property: ${line.trim()}`);
    }
  }
});

test('the control height keeps a 44px floor on a touch screen', () => {
  assert.match(tokens, /@media \(pointer: coarse\)\s*\{\s*:root\s*\{\s*--control: max\(var\(--op-control-height, 44px\), 44px\);/);
});

test('components set no literal font sizes or control heights', () => {
  for (const [file, text] of styles()) {
    if (file === 'components/Plate.svelte') continue; // the placeholder's initial is artwork, sized to its box
    for (const m of text.matchAll(/font-size:\s*([^;]+);/g)) {
      const v = m[1];
      if (/^[\d.]+em$/.test(v) || /^max\(16px, var\(--[\w-]+\)\)$/.test(v)) continue; // relative, or iOS's no-zoom floor
      // The 12px floor is the one literal a size may carry.
      const rest = v.replace(/^max\(0\.75rem, /, '');
      assert.doesNotMatch(rest, /\d(rem|px)\b/, `${file}: font-size: ${v}`);
    }
    for (const m of text.matchAll(/min-height:\s*([^;]+);/g)) {
      assert.doesNotMatch(m[1], /\b(36|40|44|48|52|56|60|64|72)px\b/, `${file}: min-height: ${m[1]}`);
    }
  }
});
