// The Sous service worker. It keeps the app shell (index.html, this build's
// assets, the icons and manifest) so the app opens without a connection, and
// keeps photos as they are viewed, and the Outpost theme as last seen. It
// never touches /v1 JSON, /mcp or /up: the library's text is stored by the
// page itself, in IndexedDB.
//
// A template: web/build/pwa.js fills in BUILD and PRECACHE at build time.

const BUILD = '__SOUS_BUILD__';
const PRECACHE = __SOUS_PRECACHE__;
const SHELL = `sous-shell-${BUILD}`;
const IMAGES = 'sous-images-v1';
const THEME_CACHE = 'sous-theme-v1';
const THEME = '/.outpost/theme.css';
const IMAGE_BUDGET = 200 * 1024 * 1024;
const IMAGE_MAX = 10 * 1024 * 1024;
const NAVIGATION_TIMEOUT = 3000;
const BYPASS = /^\/(v1|mcp|up)(\/|$)/;
const IMAGE = /^\/v1\/images\/[^/]+$/;

// Every file must come from this build: a redirect or a page from the Outpost
// gateway (its login, say) fails the install, and the old worker stays. A
// failed install leaves no half-filled shell behind.
self.addEventListener('install', (e) => {
  e.waitUntil(
    (async () => {
      const cache = await caches.open(SHELL);
      try {
        await Promise.all(PRECACHE.map((url) => precache(cache, url)));
      } catch (err) {
        await caches.delete(SHELL);
        throw err;
      }
      await self.skipWaiting();
    })(),
  );
});

// A hashed asset never changes, so one an older shell already holds is
// copied rather than downloaded again. The page, icons and manifest keep
// their names across builds, so they always come from the network.
async function precache(cache, url) {
  const held = url.startsWith('/assets/') && (await caches.match(url));
  if (held) return cache.put(url, held);
  const res = await fetch(new Request(url, { cache: 'reload', redirect: 'manual' }));
  if (!res.ok || res.type !== 'basic') throw new Error(`precache ${url}: ${res.status || res.type}`);
  if (url === '/') {
    const body = await res.clone().text();
    if (!body.includes(`name="sous-build" content="${BUILD}"`)) throw new Error('precache /: not this build');
  }
  await cache.put(url, res);
}

// The last complete shell before this one stays, so a page still open on
// that build can load the chunks it has yet to ask for. A shell is complete
// once it holds the page, which an install that got that far stored.
self.addEventListener('activate', (e) => {
  e.waitUntil(
    (async () => {
      const shells = (await caches.keys()).filter((k) => k.startsWith('sous-shell-'));
      const complete = [];
      for (const k of shells) if (k !== SHELL && (await (await caches.open(k)).match('/'))) complete.push(k);
      const keep = keptShells(shells, SHELL, complete);
      await Promise.all(shells.filter((k) => !keep.includes(k)).map((k) => caches.delete(k)));
      await self.clients.claim();
      for (const client of await self.clients.matchAll({ type: 'window' })) {
        client.postMessage({ type: 'sous:activated', build: BUILD });
      }
    })(),
  );
});

self.addEventListener('message', (e) => {
  if (e.data?.type === 'sous:build?') e.source?.postMessage({ type: 'sous:build', build: BUILD });
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (IMAGE.test(url.pathname)) {
    // Each width is its own photo (?w=), so the query is part of the key.
    const got = image(req, url.pathname + url.search);
    e.respondWith(got.then((g) => g.res));
    e.waitUntil(got.then((g) => g.kept));
    return;
  }
  if (BYPASS.test(url.pathname)) return;
  if (url.pathname === THEME) {
    const got = theme(req);
    e.respondWith(got.then((g) => g.res));
    e.waitUntil(got.then((g) => g.kept));
    return;
  }
  if (req.mode === 'navigate') {
    e.respondWith(navigate(req));
  } else if (url.pathname.startsWith('/assets/') || PRECACHE.includes(url.pathname)) {
    e.respondWith(caches.match(url.pathname).then((hit) => hit ?? fetch(req)));
  }
});

// Pages come from the network, so a new build shows up on the next load. A
// gateway redirect goes through to the login; no answer within the timeout,
// or a server error, opens the cached shell. Pages are never cached here.
async function navigate(req) {
  let timer;
  try {
    const timeout = new Promise((_, reject) => (timer = setTimeout(() => reject(new Error('timeout')), NAVIGATION_TIMEOUT)));
    const res = await Promise.race([fetch(req), timeout]);
    if (res.status >= 500) return (await shell()) ?? res;
    return res;
  } catch {
    return (await shell()) ?? Response.error();
  } finally {
    clearTimeout(timer);
  }
}

async function shell() {
  return (await (await caches.open(SHELL)).match('/')) ?? (await caches.match('/'));
}

// The Outpost theme, stale-while-revalidate: the copy last seen answers at
// once, so the installed app keeps the operator's theme without a
// connection rather than dropping to Sous's own palette mid-cook, and the
// network's answer replaces it for the next load. Only a stylesheet is
// kept; a 404 (Outpost gone, or Sous run on its own) drops the copy, so the
// fallbacks stand again from the load after.
async function theme(req) {
  const cache = await caches.open(THEME_CACHE);
  const hit = await cache.match(THEME);
  const fresh = fetch(req).then(
    async (res) => {
      const type = res.headers.get('content-type') ?? '';
      try {
        if (res.ok && res.type === 'basic' && type.startsWith('text/css')) await cache.put(THEME, res.clone());
        else if (res.status === 404) await cache.delete(THEME);
      } catch {
        // A full disk: the theme is fetched again next time.
      }
      return res;
    },
    () => null,
  );
  if (hit) return { res: hit, kept: fresh.catch(() => {}) };
  const res = await fresh;
  return { res: res ?? Response.error(), kept: null };
}

// Photos are immutable, so a stored one is always right. A new one is kept
// if it is an image of 10 MB or less, and the oldest go once the store
// passes its budget. Without a connection a scaled copy (?w=) not yet kept
// falls back to the original if that was (a photo seen before scaled copies
// existed); an unseen photo fails, and the page shows the dish's initial in
// its place.
async function image(req, key) {
  const cache = await caches.open(IMAGES);
  const hit = await cache.match(key, { ignoreVary: true });
  if (hit) return { res: hit, kept: null };
  let res;
  try {
    res = await fetch(req);
  } catch {
    const original = key.includes('?') ? await cache.match(key.slice(0, key.indexOf('?')), { ignoreVary: true }) : null;
    return { res: original ?? Response.error(), kept: null };
  }
  const type = res.headers.get('content-type') ?? '';
  if (!res.ok || res.type !== 'basic' || !type.startsWith('image/')) return { res, kept: null };
  return { res, kept: keep(cache, key, res.clone()) };
}

async function keep(cache, key, res) {
  try {
    const blob = await res.blob();
    if (blob.size > IMAGE_MAX) return;
    const headers = new Headers(res.headers);
    headers.set('x-sous-bytes', String(blob.size));
    await cache.put(key, new Response(blob, { status: res.status, statusText: res.statusText, headers }));
    if (sizes) {
      sizes.delete(key); // a photo stored again counts as new
      sizes.set(key, blob.size);
    }
    await trimSoon();
  } catch {
    // A full disk or a dropped body: the photo is fetched again next time.
  }
}

// Photos often arrive a screenful at a time, so trimming waits for a lull.
let trimming = null;
function trimSoon() {
  trimming ??= new Promise((resolve) => setTimeout(resolve, 2000)).then(trim).finally(() => (trimming = null));
  return trimming;
}

// The size of each stored photo by path, oldest first: read from the store
// once per worker, then kept in step as photos are added and dropped.
let sizes = null;

async function trim() {
  const cache = await caches.open(IMAGES);
  if (!sizes) {
    const read = new Map();
    for (const req of await cache.keys()) {
      const res = await cache.match(req, { ignoreVary: true });
      read.set(new URL(req.url).pathname, Number(res?.headers.get('x-sous-bytes')) || 0);
    }
    sizes ??= read;
  }
  const drop = evictions([...sizes].map(([key, bytes]) => ({ key, bytes })), IMAGE_BUDGET);
  for (const key of drop) sizes.delete(key);
  await Promise.all(drop.map((key) => cache.delete(key, { ignoreVary: true })));
}

/** The keys to delete, oldest first, to bring entries (oldest first) within budget bytes. */
function evictions(entries, budget) {
  let total = entries.reduce((sum, e) => sum + e.bytes, 0);
  const out = [];
  for (const e of entries) {
    if (total <= budget) break;
    out.push(e.key);
    total -= e.bytes;
  }
  return out;
}

/** The shell caches to keep: this one and the last complete one made before
 *  it. Cache names list in the order they were made; complete lists the ones
 *  that hold the page. */
function keptShells(shells, current, complete = shells) {
  const before = shells.slice(0, Math.max(0, shells.indexOf(current))).filter((k) => complete.includes(k));
  return before.length ? [before.at(-1), current] : [current];
}
