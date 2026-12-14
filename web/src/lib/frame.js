// Outpost's frame (outpost-spec.md §18, "Linking back to the portal"): the
// portal to link home to from the masthead, and where a sign-out is posted.
// Behind the gateway it is /.outpost/frame.json on Sous's own host. Without
// Outpost nothing serves that path (internal/ui answers 404), and the frame
// stays empty: Sous shows no way home rather than guessing at one.

export const FRAME = '/.outpost/frame.json';

const EMPTY = Object.freeze({ portal: null, signOut: null });

/** The parts of frame.json Sous uses, checked: the portal's name and
 *  absolute http(s) URL, and the sign-out's path, only when someone is
 *  signed in, it is posted, and it is on this origin. Fields Sous doesn't
 *  know are ignored. */
export function readFrame(j, origin) {
  let portal = null;
  if (typeof j?.portal?.url === 'string') {
    try {
      const u = new URL(j.portal.url);
      if (u.protocol === 'https:' || u.protocol === 'http:') {
        const name = typeof j.portal.name === 'string' && j.portal.name.trim() ? j.portal.name.trim() : 'Outpost';
        portal = { name, url: u.href };
      }
    } catch {
      // Not a URL: no link home.
    }
  }
  let signOut = null;
  const so = j?.sign_out;
  if (j?.user && typeof so?.url === 'string' && String(so.method ?? 'POST').toUpperCase() === 'POST') {
    try {
      const u = new URL(so.url, origin);
      if (u.origin === origin) signOut = u.pathname + u.search;
    } catch {
      // Not a URL: Sous's own account link stands.
    }
  }
  return portal || signOut ? { portal, signOut } : EMPTY;
}

/** Fetch and read the frame; anything but JSON from the gateway (a 404
 *  without Outpost, no connection) is an empty frame. */
export async function loadFrame(fetchFn = fetch, origin = location.origin) {
  try {
    const res = await fetchFn(FRAME, { credentials: 'same-origin', cache: 'no-store', headers: { accept: 'application/json' } });
    if (!res.ok || !(res.headers.get('content-type') ?? '').includes('json')) return EMPTY;
    return readFrame(await res.json(), origin);
  } catch {
    return EMPTY;
  }
}
