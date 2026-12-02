// ─────────────────────────────────────────────────────────────
// Service worker: saytni internetsiz ham ochish imkonini beradi.
//
//  • O'rnatilganda dastur fayllarining hammasini (asset-manifest.json ro'yxati) keshga yozadi.
//  • Sahifa so'rovlari: avval internet, bo'lmasa keshdagi dastur ("shell").
//  • /assets/* (nomida hash bor, o'zgarmaydi): avval kesh.
//  • /api/* ga tegmaydi — server so'rovlari har doim to'g'ridan-to'g'ri ketadi.
// Yangi versiya chiqsa, kesh yangilanadi va eski fayllar o'chiriladi.
// ─────────────────────────────────────────────────────────────
const CACHE = 'linguaup-app'
// Server ba'zan `Vary: Origin` kabi sarlavha yuboradi — keshdagi fayl so'rovga "mos emas" deb hisoblanmasligi uchun ignoreVary
const find = (cache, req) => cache.match(req, { ignoreVary: true })
const EXTRA = ['/', '/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png']

// Vite yaratgan ro'yxatdan barcha fayl manzillarini yig'ish
async function appUrls() {
  const urls = new Set(EXTRA)
  try {
    const res = await fetch('/asset-manifest.json', { cache: 'no-store' })
    const manifest = await res.json()
    for (const e of Object.values(manifest)) {
      if (e.file) urls.add('/' + e.file)
      for (const f of [...(e.css ?? []), ...(e.assets ?? [])]) urls.add('/' + f)
    }
  } catch {
    // Ro'yxat topilmasa (masalan, ishlab chiqish rejimi) — faqat asosiy fayllar
  }
  return [...urls]
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const urls = await appUrls()
      const cache = await caches.open(CACHE)
      // Bitta fayl yuklanmasa ham qolganlari saqlanaveradi
      await Promise.allSettled(urls.map((u) => cache.add(new Request(u, { cache: 'reload' }))))
      // Yangi ro'yxatda yo'q eski fayllarni o'chiramiz
      const keep = new Set(urls)
      for (const req of await cache.keys()) if (!keep.has(new URL(req.url).pathname)) await cache.delete(req)
      await self.skipWaiting()
    })(),
  )
})

self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))

self.addEventListener('fetch', (event) => {
  const req = event.request
  const url = new URL(req.url)
  if (req.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return

  // Sahifaga o'tish: avval internet; yo'q bo'lsa — keshdagi dastur (SPA, barcha manzillar bitta index.html)
  if (req.mode === 'navigate') {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE)
        try {
          const fresh = await fetch(req)
          if (fresh.ok) cache.put('/', fresh.clone())
          return fresh
        } catch {
          return (await find(cache, '/')) ?? Response.error()
        }
      })(),
    )
    return
  }

  // Hash'li fayllar: avval kesh; boshqa fayllar: keshdagini ber, orqada yangila
  const immutable = url.pathname.startsWith('/assets/')
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE)
      const cached = await find(cache, req)
      if (cached && immutable) return cached
      const network = fetch(req)
        .then((res) => {
          if (res.ok) cache.put(req, res.clone())
          return res
        })
        .catch(() => cached ?? Response.error())
      return cached ?? network
    })(),
  )
})
