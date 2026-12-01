// ─────────────────────────────────────────────────────────────
// Faollik servisi: kunlik maqsad, bugungi mashqlar va streak.
// Barcha funksiyalar async — backendga o'tganda faqat ichki
// qismini fetch('/api/activity') ga almashtirish kifoya.
// ─────────────────────────────────────────────────────────────
import { readJSON, writeJSON } from './storage'
import { dateKey, computeStreak } from '../utils/date'

const KEY = 'activity'
const DEFAULT = { goal: 10, days: {} } // days: { "2026-12-01": { words: 4, tests: 1 } }

function load() {
  return { ...DEFAULT, ...readJSON(KEY, DEFAULT) }
}

// type: "words" (Bilaman bosilgan so'z) yoki "tests" (yakunlangan test)
export async function logActivity(type, amount = 1) {
  const data = load()
  const today = dateKey()
  const day = data.days[today] ?? { words: 0, tests: 0 }
  day[type] = (day[type] ?? 0) + amount
  data.days[today] = day
  writeJSON(KEY, data)
  return day
}

export async function getActivitySummary() {
  const data = load()
  const today = data.days[dateKey()] ?? { words: 0, tests: 0 }
  return {
    goal: data.goal,
    today,
    streak: computeStreak(data.days),
    days: data.days,
  }
}

export async function setDailyGoal(goal) {
  const data = load()
  data.goal = Math.max(1, Math.min(100, Number(goal) || DEFAULT.goal))
  writeJSON(KEY, data)
  return data.goal
}
