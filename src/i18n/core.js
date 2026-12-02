// ─────────────────────────────────────────────────────────────
// Tarjima tizimining yadrosi (React'siz — servislar ham foydalana oladi).
//
// G'oya: kodda MATNNING O'ZI (o'zbekcha) kalit sifatida yoziladi:
//     t("Bugungi reja")
// Ruscha va inglizcha tarjimalar dict/ru.js va dict/en.js da shu kalit bilan
// saqlanadi. Tarjima topilmasa — o'zbekcha matn ko'rinadi (sayt hech qachon
// "bo'sh" qolmaydi).
//
// O'zgaruvchilar: t("Karta {n}/{total}", { n: 2, total: 10 })
// ─────────────────────────────────────────────────────────────
export const LANGS = [
  { code: 'uz', label: "O'zbekcha", short: 'UZ', flag: '🇺🇿' },
  { code: 'ru', label: 'Русский', short: 'RU', flag: '🇷🇺' },
  { code: 'en', label: 'English', short: 'EN', flag: '🇬🇧' },
]

// O'zbekcha — kalitning o'zi (lug'at shart emas). Ruscha va inglizcha lug'atlar
// alohida fayllarda turadi va faqat tanlanganda yuklanadi (sayt tezroq ochiladi).
const dicts = { uz: {}, ru: null, en: null }
const loaders = { ru: () => import('./dict/ru.js'), en: () => import('./dict/en.js') }
let current = 'uz'

export async function loadDict(code) {
  if (dicts[code] || !loaders[code]) return
  dicts[code] = (await loaders[code]()).default
}

export const getLang = () => current
export const setCurrentLang = (code) => {
  if (LANGS.some((l) => l.code === code)) current = code
}

const fill = (text, params) =>
  params ? text.replace(/\{(\w+)\}/g, (m, k) => (params[k] !== undefined ? String(params[k]) : m)) : text

// Berilgan tilda tarjima qiladi
export function translate(lang, key, params) {
  const text = dicts[lang]?.[key] ?? key
  return fill(text, params)
}

// React'dan tashqarida (masalan, servislardagi bildirishnomalar uchun) — joriy tilda
export const tr = (key, params) => translate(current, key, params)

// Ma'lumot fayllarida (data/*.js) tarjima qilinadigan matnni belgilash uchun.
// Hech narsa o'zgartirmaydi, faqat tekshiruv skripti uni "tarjima kerak" deb topadi;
// matn komponentda t(item.label) bilan tarjima qilinadi.
export const tx = (text) => text
