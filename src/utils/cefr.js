import { tx, tr } from '../i18n/core'

// ─────────────────────────────────────────────────────────────
// Ballni CEFR darajasi va taxminiy IELTS bandiga aylantirish.
// Bu RASMIY baholash emas — faqat yo'nalish berish uchun taxmin.
// ─────────────────────────────────────────────────────────────

// minPercent — shu darajaga kirish uchun kerakli minimal foiz
// band — IELTS bandi oralig'i (daraja ichidagi o'rniga qarab hisoblanadi)
export const CEFR_SCALE = [
  { level: 'A1', minPercent: 0, band: [2.0, 3.0], text: tx("Oddiy iboralar va kundalik so'zlarni tushunasiz. Asosiy grammatikani mustahkamlashdan boshlang.") },
  { level: 'A2', minPercent: 25, band: [3.0, 4.0], text: tx("Tanish mavzularda oddiy suhbat qura olasiz. Endi zamonlar va lug'at boyligiga e'tibor bering.") },
  { level: 'B1', minPercent: 45, band: [4.0, 5.0], text: tx("Kundalik vaziyatlarda erkin muloqot qilasiz. Murakkabroq grammatika va reading mashqlari tavsiya etiladi.") },
  { level: 'B2', minPercent: 65, band: [5.5, 6.5], text: tx("Murakkab matnlarni tushunasiz va fikringizni asoslab bera olasiz. Akademik lug'at ustida ishlang.") },
  { level: 'C1', minPercent: 85, band: [7.0, 8.0], text: tx("Ingliz tilidan akademik va professional muhitda erkin foydalana olasiz. Ajoyib natija!") },
]

const roundHalf = (n) => Math.round(n * 2) / 2

export function evaluatePlacement(correct, total) {
  const percent = (correct / total) * 100
  // Shartga mos keladigan eng yuqori darajani topamiz
  const idx = CEFR_SCALE.findLastIndex((s) => percent >= s.minPercent)
  const current = CEFR_SCALE[idx]
  const nextMin = CEFR_SCALE[idx + 1]?.minPercent ?? 100

  // Daraja ichidagi o'rni (0..1) → band oralig'ida chiziqli hisoblash
  const position = Math.min(1, (percent - current.minPercent) / (nextMin - current.minPercent))
  const [lo, hi] = current.band
  const band = roundHalf(lo + (hi - lo) * position)

  return { level: current.level, band: band.toFixed(1), description: tr(current.text) }
}
