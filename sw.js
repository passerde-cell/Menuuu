// Menuuu SW v6：網路優先（3.5 秒逾時）→ 快取；只快取成功回應
const CACHE = 'menuuu-v6';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon.png'];
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => {})))));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try {
      const r = await fetch(e.request, { signal: AbortSignal.timeout(3500) });
      if (r.ok && r.type === 'basic' && !r.redirected) e.waitUntil(c.put(e.request, r.clone()).catch(() => {}));
      return r;
    } catch {
      return (await c.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' ? ((await c.match('./')) || (await c.match('index.html'))) : undefined) || Response.error();
    }
  })());
});
