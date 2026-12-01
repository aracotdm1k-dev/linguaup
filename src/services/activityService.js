// ─────────────────────────────────────────────────────────────
// Faollik servisi: kunlik maqsad, XP, streak va kunlik hisoblagichlar.
// Har bir kun uchun: { words, tests, xp, listening, writing, speaking }
// Barcha funksiyalar async — backendga o'tganda faqat ichki
// qismini fetch('/api/activity') ga almashtirish kifoya.
// ─────────────────────────────────────────────────────────────
import { readJSON, writeJSON } from './storage'
import { dateKey, computeStreak } from '../utils/date'

const KEY = 'activity'
const DEFAULT = { goal: 10, days: {} }
const EMPTY_DAY = { words: 0, tests: 0, xp: 0, listening: 0, writing: 0, speaking: 0 }

function load() {
  return { ...DEFAULT, ...readJSON(KEY, DEFAULT) }
}

// type: "words" | "tests" | "xp" | "listening" | "writing" | "speaking"
export async function logActivity(type, amount = 1) {
  const data = load()
  const today = dateKey()
  const day = { ...EMPTY_DAY, ...data.days[today] }
  day[type] = (day[type] ?? 0) + amount
  data.days[today] = day
  writeJSON(KEY, data)
  return day
}

// Barcha kunlar bo'yicha yig'indilar
function totals(days) {
  const t = { ...EMPTY_DAY }
  for (const d of Object.values(days)) {
    for (const k of Object.keys(t)) t[k] += d[k] ?? 0
  }
  return t
}

export async function getActivitySummary() {
  const data = load()
  const today = { ...EMPTY_DAY, ...data.days[dateKey()] }
  return {
    goal: data.goal,
    today,
    streak: computeStreak(data.days),
    days: data.days,
    totals: totals(data.days),
  }
}

export async function setDailyGoal(goal) {
  const data = load()
  data.goal = Math.max(1, Math.min(100, Number(goal) || DEFAULT.goal))
  writeJSON(KEY, data)
  return data.goal
}
