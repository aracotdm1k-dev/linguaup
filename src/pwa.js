// ─────────────────────────────────────────────────────────────
// PWA: o'rnatish taklifini ushlab turadi va service worker'ni ro'yxatdan o'tkazadi.
// Brauzer "ilovani o'rnatish" hodisasini sahifa ochilishi bilan yuboradi — React yuklanguncha
// yo'qolib ketmasligi uchun uni shu yerda (eng boshida) ushlab qolamiz.
// ─────────────────────────────────────────────────────────────
let deferred = null
const listeners = new Set()
const emit = () => listeners.forEach((fn) => fn())

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault() // brauzerning o'z bannerini o'rniga o'zimizning tugmani ko'rsatamiz
    deferred = e
    emit()
  })
  window.addEventListener('appinstalled', () => {
    deferred = null
    emit()
  })
}

export const subscribeInstall = (fn) => {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
export const canPromptInstall = () => Boolean(deferred)

// "O'rnatish" tugmasi bosilganda: brauzer oynasini ko'rsatadi
export async function promptInstall() {
  if (!deferred) return 'unavailable'
  deferred.prompt()
  const { outcome } = await deferred.userChoice
  deferred = null
  emit()
  return outcome // 'accepted' | 'dismissed'
}

// Service worker faqat tayyor (production) versiyada ishlaydi
export function registerServiceWorker() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}))
  // Yangi versiya chiqqanda eski bo'lakcha topilmasa — sahifani yangilaymiz
  window.addEventListener('vite:preloadError', () => window.location.reload())
}
