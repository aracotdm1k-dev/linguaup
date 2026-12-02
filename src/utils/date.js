// Sana bilan ishlash yordamchilari.
// Diqqat: toISOString() UTC qaytaradi; Toshkentda yarim tunda sana
// noto'g'ri bo'lib qolmasligi uchun MAHALLIY sanadan foydalanamiz.
export function dateKey(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}` // masalan: "2026-12-01"
}

export function addDays(date, n) {
  const copy = new Date(date)
  copy.setDate(copy.getDate() + n)
  return copy
}

// Ketma-ket faol kunlar soni (streak).
// Bugun hali mashq qilinmagan bo'lsa, kechagi kundan sanaymiz —
// shunda kun davomida streak "0" bo'lib ko'rinmaydi.
export function computeStreak(activeDays, today = new Date()) {
  const has = (d) => Boolean(activeDays[dateKey(d)])
  let cursor = has(today) ? today : addDays(today, -1)
  let streak = 0
  while (has(cursor)) {
    streak++
    cursor = addDays(cursor, -1)
  }
  return streak
}

// "01.12" ko'rinishida qisqa sana (grafik o'qi uchun)
export function shortDate(timestamp) {
  const d = new Date(timestamp)
  return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}`
}

// Interfeys tili → brauzer "locale" kodi (hafta kunlari, vaqt formatlari uchun)
export const localeOf = (lang) => ({ uz: 'uz-UZ', ru: 'ru-RU', en: 'en-GB' })[lang] ?? 'uz-UZ'
