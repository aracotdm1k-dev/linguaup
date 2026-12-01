// ─────────────────────────────────────────────────────────────
// So'z yodlash servisi: har bir so'zning SRS holatini saqlaydi.
// Saqlanadigan shakl: { "B1:achieve": { box, due, reviews, lastReviewed } }
// ─────────────────────────────────────────────────────────────
import { readJSON, writeJSON, readText, writeText } from './storage'
import { nextState, LEARNED_BOX, MASTERED_BOX } from '../utils/srs'
import { LEVELS, wordsByLevel } from '../data/words'
import { logActivity } from './activityService'

const KEY = 'vocab-progress'

export async function getWordProgress() {
  return readJSON(KEY, {})
}

// Foydalanuvchi javobini saqlaydi va yangi holatni qaytaradi
export async function saveReview(wordId, known) {
  const progress = readJSON(KEY, {})
  progress[wordId] = nextState(progress[wordId], known)
  writeJSON(KEY, progress)
  if (known) await logActivity('words')
  return progress[wordId]
}

// Dashboard va daraja tanlash uchun statistika
export async function getVocabStats() {
  const progress = readJSON(KEY, {})
  const byLevel = {}
  let learned = 0
  let mastered = 0
  for (const level of LEVELS) {
    const words = wordsByLevel[level]
    const l = words.filter((w) => (progress[w.id]?.box ?? 0) >= LEARNED_BOX).length
    const m = words.filter((w) => (progress[w.id]?.box ?? 0) >= MASTERED_BOX).length
    byLevel[level] = { total: words.length, learned: l, mastered: m }
    learned += l
    mastered += m
  }
  return { learned, mastered, byLevel }
}

// Oxirgi tanlangan daraja (qulaylik uchun)
export function getLastLevel() {
  return readText('flashcards-level', 'A1')
}
export function setLastLevel(level) {
  writeText('flashcards-level', level)
}
