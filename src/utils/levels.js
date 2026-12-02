import { tx, tr } from '../i18n/core'

// ─────────────────────────────────────────────────────────────
// XP → foydalanuvchi darajasi (Level).
// Har keyingi darajaga o'tish uchun oldingisidan 100 XP ko'proq kerak:
//   Level 2 — 100 XP, Level 3 — 300 XP, Level 4 — 600 XP, Level 5 — 1000 XP ...
// ─────────────────────────────────────────────────────────────
export const levelThreshold = (level) => 50 * (level - 1) * level

export function levelFromXP(xp) {
  let level = 1
  while (xp >= levelThreshold(level + 1)) level++
  const start = levelThreshold(level)
  const next = levelThreshold(level + 1)
  return { level, current: xp - start, needed: next - start, total: xp }
}

const TITLES = [tx("Yangi boshlovchi"), tx("Izlanuvchi"), tx("O'quvchi"), tx("Bilimdon"), tx("Tajribali"), tx("Usta"), tx("Ekspert"), tx("Afsona")]
export const levelTitle = (level) => tr(TITLES[Math.min(level - 1, TITLES.length - 1)])
