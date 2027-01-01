import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

test('the mock API loads recipes when the checkout path needs URL escaping', async (t) => {
  const root = mkdtempSync(join(tmpdir(), 'sous kitchen '));
  t.after(() => rmSync(root, { recursive: true }));
  const mock = join(root, 'web', 'mock');
  cpSync(new URL('../mock/', import.meta.url), mock, { recursive: true });
  writeFileSync(join(root, 'package.json'), '{"type":"module"}');
  mkdirSync(join(root, 'internal', 'samples', 'data'), { recursive: true });

  const { mockApi } = await import(pathToFileURL(join(mock, 'server.js')).href);
  let serve;
  mockApi().configureServer({ middlewares: { use: (fn) => (serve = fn) } });
  const status = await new Promise((resolve) => {
    const req = { method: 'GET', url: '/v1/status', headers: {} };
    serve(req, { writeHead() {}, end: (body) => resolve(JSON.parse(body)) });
  });
  assert.ok(status.recipes > 0, JSON.stringify(status));
});
