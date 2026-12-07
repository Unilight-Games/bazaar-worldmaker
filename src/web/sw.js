// Bazaar Worldmaker: the page kept in the browser (v0.47.0).
//
// Why: GitHub Pages lets a browser keep a file for ten minutes. After that every visit asks the server about each file again,
// and each answer ("not changed") is a trip of its own: on the owner's line a visit that downloaded nothing still took 3.7
// seconds to show the menu, 26 of its 31 files being asked about. Here the files of one version are kept in a cache of that
// version's name and answered from it at once.
//
//   - the page itself (index.html, en.html) is asked of the network first, so a new release is seen on the first visit after
//     it; the kept copy answers when the network does not (no connection, or four seconds of silence);
//   - every other file of this folder is answered from the cache, and fetched once when it is not there yet. The scripts carry
//     their version in their address, so a new release asks for new addresses;
//   - a new release brings a new copy of this file (build.py writes the version into it): it takes over at once and throws
//     the older caches away;
//   - what is asked for in pieces (the music) is left to the browser.
//
// The maps are not here: they live in the browser's own store (IndexedDB), as before. Nothing of another site is touched.
const VER = '__VER__', CACHE = 'bw-' + VER, HERE = new URL('./', self.location).href;
self.addEventListener('install', () => { self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('bw-') && k !== CACHE) await caches.delete(k); await self.clients.claim(); })());
});
const put = (c, q, r) => c.put(q, r).catch(() => {});       // a full store is no reason to fail the answer
async function asset(q) {
  const c = await caches.open(CACHE), hit = await c.match(q); if (hit) return hit;
  const r = await fetch(q); if (r.ok && r.type === 'basic') put(c, q, r.clone()); return r;
}
async function page(q) {
  const c = await caches.open(CACHE);
  // asked afresh each time (no-cache: the server says whether it changed), or the browser's own ten-minute copy would hide a new release
  const net = fetch(q.url, { cache: 'no-cache', credentials: 'same-origin' }).then(r => { if (r.ok && r.type === 'basic') put(c, q, r.clone()); return r; });
  try { return await Promise.race([net, new Promise((_, no) => setTimeout(() => no(new Error('slow')), 4000))]); }
  catch (err) { const hit = await c.match(q, { ignoreSearch: true }); if (hit) { net.catch(() => {}); return hit; } return net; }
}
self.addEventListener('fetch', e => {
  const q = e.request; if (q.method !== 'GET' || !q.url.startsWith(HERE) || q.headers.has('range')) return;
  e.respondWith(q.mode === 'navigate' ? page(q) : asset(q));
});
// the page that has just loaded names its own files: they are taken from the browser's ordinary cache while they are fresh
// there, so the next visit already finds them here
self.addEventListener('message', e => {
  const L = e.data && Array.isArray(e.data.keep) ? e.data.keep.filter(u => typeof u === 'string' && u.startsWith(HERE)).slice(0, 80) : null; if (!L) return;
  const gone = () => self.serviceWorker && self.serviceWorker.state === 'redundant';   // a newer keeper took over: its cache is the one to fill, and ours is thrown away
  e.waitUntil((async () => { if (gone()) return; const c = await caches.open(CACHE); for (const u of L) { try { if (gone()) { await caches.delete(CACHE); return; } if (await c.match(u)) continue; const r = await fetch(u, { cache: 'force-cache' }); if (r.ok && r.type === 'basic') await put(c, u, r); } catch (err) {} } })());
});
