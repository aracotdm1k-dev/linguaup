// ─────────────────────────────────────────────────────────────
// Oddiy spaced repetition (Leitner "qutilar" tizimi).
//
// Har bir so'z 0–5 raqamli "qutida" turadi:
//   • "Bilaman"   → keyingi qutiga o'tadi, takrorlash oralig'i uzayadi
//   • "Bilmayman" → 0-qutiga qaytadi va shu sessiyaning o'zida yana chiqadi
// ─────────────────────────────────────────────────────────────

const DAY = 24 * 60 * 60 * 1000

// Quti raqami → necha kundan keyin qayta ko'rsatiladi
export const INTERVAL_DAYS = [0, 1, 3, 7, 14, 30]
export const MAX_BOX = INTERVAL_DAYS.length - 1

// Shu qutidan boshlab so'z "yodlangan" / "mustahkam" hisoblanadi
export const LEARNED_BOX = 1
export const MASTERED_BOX = 3

// Bitta javobdan keyin so'zning yangi holatini hisoblaydi
export function nextState(prev, known, now = Date.now()) {
  const box = known ? Math.min((prev?.box ?? 0) + 1, MAX_BOX) : 0
  return {
    box,
    due: now + INTERVAL_DAYS[box] * DAY,
    reviews: (prev?.reviews ?? 0) + 1,
    lastReviewed: now,
  }
}

// Sessiya navbatini tuzadi:
// 1) vaqti kelgan eski so'zlar (eng kechikkanlari birinchi)
// 2) keyin hali ko'rilmagan yangi so'zlar
export function buildQueue(words, progress, { limit = 15, now = Date.now() } = {}) {
  const due = words
    .filter((w) => progress[w.id] && progress[w.id].due <= now)
    .sort((a, b) => progress[a.id].due - progress[b.id].due)
  const fresh = words.filter((w) => !progress[w.id])
  return [...due, ...fresh].slice(0, limit)
}

// Bilinmagan kartani navbatning biroz keyinroq joyiga qaytaradi,
// shunda u darhol emas, 3 ta kartadan keyin yana chiqadi.
export function requeue(queue, card, gap = 3) {
  const rest = queue.filter((c) => c.id !== card.id)
  const pos = Math.min(gap, rest.length)
  return [...rest.slice(0, pos), card, ...rest.slice(pos)]
}

// Massivni aralashtirish (Fisher–Yates)
export function shuffle(list) {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
