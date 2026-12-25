/**
 * Com internet, abre sempre a versão mais nova. Sem internet, ou se a rede passar
 * de 2,5 s, abre a cópia guardada no aparelho.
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
  const slow = new Promise((resolve) => setTimeout(resolve, 2500))
  e.respondWith(
    Promise.race([fresh.catch(() => undefined), slow]).then(async (r) => r || (await caches.match(key)) || fresh),
  )
})
