/* © Mohanad Abdelhay — هذا العمل من صنع مهند عبدالحي — offline copy of the site */
const C = 'en1-full';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
const saved = async r => { const c = await caches.open(C), u = new URL(r.url); if (u.pathname.endsWith('/')) u.pathname += 'index.html'; return c.match(u.origin + u.pathname); };
const net = (r, ms) => new Promise((ok, no) => { const t = setTimeout(() => no(new Error('slow')), ms); fetch(r).then(x => { clearTimeout(t); ok(x); }, x => { clearTimeout(t); no(x); }); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('files.json')) return;
  if (r.cache === 'no-cache' || r.cache === 'reload') { if (r.mode !== 'navigate') return; }
  e.respondWith((async () => {
    const still = /\.(webp|woff2|png|jpe?g)$/.test(u.pathname); if (still) { const h = await saved(r); if (h) return h; }
    const copy = await saved(r); if (!copy) return fetch(r);           // not downloaded: normal site
    try { const x = await net(r, 3500); return x.ok ? x : copy; } catch (_) { return copy; }   // no or slow internet: the saved copy
  })());
});
