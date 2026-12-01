// ─────────────────────────────────────────────────────────────
// storage.js — localStorage bilan ishlovchi eng past qatlam.
// Boshqa servislar faqat shu funksiyalardan foydalanadi.
// Backend qo'shilganda shu papkadagi servislarni fetch() ga
// almashtirasiz, komponentlar esa o'zgarmaydi.
// ─────────────────────────────────────────────────────────────

const PREFIX = 'linguaup:'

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
  } catch {
    /* e'tiborsiz qoldiramiz */
  }
}
