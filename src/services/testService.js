// ─────────────────────────────────────────────────────────────
// Test natijalari servisi (mashq testlari + daraja testi).
// Backendga o'tganda: saveTestResult → POST /api/results,
// getTestResults → GET /api/results va hokazo.
// ─────────────────────────────────────────────────────────────
import { readJSON, writeJSON } from './storage'
import { logActivity } from './activityService'

const RESULTS_KEY = 'test-results'
const PLACEMENT_KEY = 'placement-results'

const makeId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`

// result: { testId, title, type, correct, total, percent, timeUsed }
export async function saveTestResult(result) {
  const list = readJSON(RESULTS_KEY, [])
  const saved = { ...result, id: makeId(), date: Date.now() }
  list.push(saved)
  writeJSON(RESULTS_KEY, list)
  await logActivity('tests')
  return saved
}

// Eskidan yangiga tartiblangan ro'yxat
export async function getTestResults() {
  return readJSON(RESULTS_KEY, [])
}

// Har bir test bo'yicha eng yaxshi natija: { "grammar-tenses": 88, ... }
export async function getBestScores() {
  const best = {}
  for (const r of readJSON(RESULTS_KEY, [])) {
    best[r.testId] = Math.max(best[r.testId] ?? 0, r.percent)
  }
  return best
}

// Daraja testi: { level, band, correct, total }
export async function savePlacementResult(result) {
  const list = readJSON(PLACEMENT_KEY, [])
  const saved = { ...result, id: makeId(), date: Date.now() }
  list.push(saved)
  writeJSON(PLACEMENT_KEY, list)
  await logActivity('tests')
  return saved
}

export async function getLatestPlacement() {
  const list = readJSON(PLACEMENT_KEY, [])
  return list.at(-1) ?? null
}
