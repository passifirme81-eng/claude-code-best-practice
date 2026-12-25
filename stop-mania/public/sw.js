/**
 * Abre na hora pelo que está guardado (inclusive sem internet) e busca a versão
 * nova em segundo plano: uma atualização aparece na abertura seguinte.
 */
const CACHE = 'stop-mania'
const FILES = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png']

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()))
})
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))
self.addEventListener('fetch', (e) => {
  const { request } = e
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return
  const key = request.mode === 'navigate' ? './' : request
  const fresh = fetch(request).then(async (r) => {
    if (r.ok) await (await caches.open(CACHE)).put(key, r.clone())
    return r
  })
  e.waitUntil(fresh.catch(() => {}))
  e.respondWith(caches.match(key).then((hit) => hit || fresh))
})
