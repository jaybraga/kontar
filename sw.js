/* Kontar · guarda a casca do app pra abrir rápido e sem rede. Dados nunca ficam aqui. */
const V = 'kontar-v1', SHELL = ['./', './index.html', './support.js', './kd.js', './kd-ui.js', './boot.js', './config.js', './vendor/react.production.min.js', './vendor/react-dom.production.min.js', './vendor/babel.min.js', './vendor/supabase.js', './icon.svg'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const request = e.request, url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== location.origin || request.cache === 'no-store') return;
  const revalidate = request.mode === 'navigate' || /\/(kd(?:-ui)?|boot)\.js$/.test(url.pathname);
  e.respondWith(fetch(request, revalidate ? { cache: 'no-cache' } : undefined).then(response => {
    if (response.ok) {
      const copy = response.clone();
      e.waitUntil(caches.open(V).then(cache => cache.put(request, copy)));
    }
    return response;
  }).catch(() => caches.match(request)));
});
