// ─────────────────────────────────────────────────────────────
// storage.js — localStorage bilan ishlovchi eng past qatlam.
// Boshqa servislar faqat shu funksiyalardan foydalanadi.
// Backend qo'shilganda shu papkadagi servislarni fetch() ga
// almashtirasiz, komponentlar esa o'zgarmaydi.
// ─────────────────────────────────────────────────────────────

const PREFIX = 'linguaup:'

// ── Serverga sinxronlanmaydigan kalitlar (faqat shu qurilmaga tegishli) ──
const LOCAL_ONLY = new Set(['theme', 'lang', 'sync-meta', 'flashcards-level'])
export const isSyncable = (key) => !LOCAL_ONLY.has(key)

// Sinxronlash xizmati shu yerga "ma'lumot o'zgardi" signalini ulaydi
let changeListener = null
export const onStorageChange = (fn) => {
  changeListener = fn
}
const notify = (key) => {
  if (isSyncable(key)) changeListener?.(key)
}

// JSON qiymatni o'qish. Xato bo'lsa (masalan, maxfiy rejimda
// localStorage bloklangan bo'lsa) standart qiymat qaytadi.
export function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export function writeJSON(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
    notify(key)
  } catch {
    // Saqlab bo'lmasa ilova ishlashda davom etadi
  }
}

// Oddiy matn (masalan, mavzu: "dark" / "light")
export function readText(key, fallback = null) {
  try {
    return localStorage.getItem(PREFIX + key) ?? fallback
  } catch {
    return fallback
  }
}

export function writeText(key, value) {
  try {
    localStorage.setItem(PREFIX + key, value)
    notify(key)
  } catch {
    /* e'tiborsiz qoldiramiz */
  }
}

// ── Zaxira nusxa (backup) ─────────────────────────────────────
// Barcha "linguaup:" kalitlarini bitta obyektga yig'adi
export function exportAll() {
  const data = {}
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (k?.startsWith(PREFIX)) data[k.slice(PREFIX.length)] = localStorage.getItem(k)
    }
  } catch {
    /* bo'sh qaytadi */
  }
  return data
}

// Faqat serverga yuboriladigan kalitlar (mavzu, til kabilar chiqarib tashlanadi)
export function exportSyncable() {
  return Object.fromEntries(Object.entries(exportAll()).filter(([k]) => isSyncable(k)))
}

// Zaxiradan tiklash: avval eski ma'lumot o'chiriladi
export function importAll(data) {
  clearAll()
  for (const [k, v] of Object.entries(data)) {
    if (typeof v === 'string') writeText(k, v)
  }
}

// Serverdan kelgan ma'lumot bilan almashtirish — "o'zgardi" signali yuborilmaydi
export function replaceSyncable(map) {
  try {
    for (const k of Object.keys(exportSyncable())) localStorage.removeItem(PREFIX + k)
    for (const [k, v] of Object.entries(map)) if (isSyncable(k)) localStorage.setItem(PREFIX + k, v)
  } catch {
    /* e'tiborsiz */
  }
}

// Mavzu va til saqlanadi (qurilma sozlamalari); qolgani o'chadi
export function clearAll({ silent = false } = {}) {
  try {
    const keys = []
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (k?.startsWith(PREFIX) && k !== PREFIX + 'theme' && k !== PREFIX + 'lang') keys.push(k)
    }
    keys.forEach((k) => localStorage.removeItem(k))
    if (!silent) changeListener?.('*')
  } catch {
    /* e'tiborsiz */
  }
}
