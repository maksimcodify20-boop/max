const CACHE_NAME = 'zyro-ai-pwa-v3';
// Cloudflare Pages serves clean URLs (./business, not ./business.html), so pages are cached under them.
const PAGES = ['./', './ai-assistant', './website-creator', './business', './report'];
const ASSETS = ['./manifest.webmanifest', './app-icon.svg', './favicon.svg'];

function isCacheable(res) {
  return res && res.ok && res.type === 'basic' && !res.redirected;
}
// /zyro-ai/index.html -> /zyro-ai/, /zyro-ai/business.html -> /zyro-ai/business
function pageKey(url) {
  let path = url.pathname;
  if (path.endsWith('/index.html')) path = path.slice(0, -'index.html'.length);
  else if (path.endsWith('.html')) path = path.slice(0, -'.html'.length);
  return url.origin + path;
}

self.addEventListener('install', event => {
  // Each file is cached on its own: one failed request must not break the whole install.
  event.waitUntil(caches.open(CACHE_NAME).then(cache => Promise.all([...PAGES, ...ASSETS].map(url =>
    fetch(url, { cache: 'no-cache' }).then(res => {
      if (isCacheable(res)) return cache.put(url, res);
    }).catch(() => {})
  ))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('zyro-ai-pwa-') && k !== CACHE_NAME).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  const isPage = req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html');
  if (isPage) {
    // Pages: network first so fixes deploy promptly; the cache is the offline fallback.
    event.respondWith(fetch(req).then(res => {
      if (isCacheable(res)) {
        const copy = res.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(pageKey(url), copy));
      }
      return res;
    }).catch(() => caches.match(pageKey(url), { ignoreSearch: true })
      .then(cached => cached || caches.match(req, { ignoreSearch: true }))
      .then(cached => cached || caches.match(new URL('./', self.registration.scope).href))));
    return;
  }
  // Static files: cache first, then network.
  event.respondWith(caches.match(req).then(cached => cached || fetch(req).then(res => {
    if (isCacheable(res)) {
      const copy = res.clone();
      caches.open(CACHE_NAME).then(cache => cache.put(req, copy));
    }
    return res;
  })));
});
