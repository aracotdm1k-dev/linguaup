// ─────────────────────────────────────────────────────────────
// Toshkent vaqti bilan ishlash (UTC+5, yozgi vaqt yo'q).
// Server odatda UTC vaqtida ishlaydi, shuning uchun vaqt zonasini aniq beramiz.
// ─────────────────────────────────────────────────────────────
export const TZ = 'Asia/Tashkent'
const OFFSET = '+05:00'

// AI ga "hozir qancha vaqt" ekanini aytish uchun: "2026-12-02 15:04, Wednesday"
export function nowForPrompt(date = new Date()) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', weekday: 'long', hourCycle: 'h23' })
      .formatToParts(date)
      .map((x) => [x.type, x.value]),
  )
  return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}, ${p.weekday}`
}

// "2026-12-03T09:00" (Toshkent vaqti) → millisekundlar. Noto'g'ri bo'lsa — null
export function parseLocal(value) {
  if (typeof value !== 'string') return null
  const m = value.trim().match(/^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2})(?::\d{2})?$/)
  if (!m) return null
  const ms = Date.parse(`${m[1]}T${m[2]}:00${OFFSET}`)
  return Number.isNaN(ms) ? null : ms
}

// Foydalanuvchiga ko'rsatish uchun: "3-dekabr, 09:00"
const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr']
export function formatLocal(ms) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', { timeZone: TZ, year: 'numeric', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date(ms))
      .map((x) => [x.type, x.value]),
  )
  // Boshqa yil bo'lsa, yilni ham ko'rsatamiz
  const year = p.year !== String(new Date().getFullYear()) ? ` ${p.year}` : ''
  return `${Number(p.day)}-${MONTHS[Number(p.month) - 1]}${year}, ${p.hour}:${p.minute}`
}
