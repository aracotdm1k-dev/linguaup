// ─────────────────────────────────────────────────────────────
// Mukofotlar: XP berish, daraja oshishi va yangi nishonlarni aniqlash.
// Natijani ekranga chiqarish uchun window'ga "linguaup:toast" hodisasi
// yuboriladi — uni components/ui/Toaster.jsx tinglaydi.
// ─────────────────────────────────────────────────────────────
import { readJSON, writeJSON } from './storage'
import { logActivity, getActivitySummary } from './activityService'
import { getVocabStats } from './vocabService'
import { getTestResults, getLatestPlacement } from './testService'
import { ACHIEVEMENTS } from '../utils/achievements'
import { levelFromXP } from '../utils/levels'
import { tr } from '../i18n/core'

// Har bir harakat uchun XP miqdori
export const XP = {
  WORD_KNOWN: 2,
  WORD_PRACTICE: 1,
  TEST_CORRECT: 2,
  TEST_DONE: 10,
  PLACEMENT_DONE: 20,
  LISTENING_CORRECT: 3,
  MATCH_DONE: 10,
  WRITING_DONE: 25,
  SPEAKING_DONE: 15,
}

const SEEN_KEY = 'badges-seen'

export function toast(detail) {
  window.dispatchEvent(new CustomEvent('linguaup:toast', { detail }))
}

// Nishonlar uchun umumiy statistika
export async function getStats() {
  const [vocab, activity, results, placement] = await Promise.all([
    getVocabStats(),
    getActivitySummary(),
    getTestResults(),
    getLatestPlacement(),
  ])
  return {
    learned: vocab.learned,
    mastered: vocab.mastered,
    tests: results.length,
    perfectTests: results.filter((r) => r.percent === 100).length,
    placementDone: Boolean(placement),
    streak: activity.streak,
    xp: activity.totals.xp,
    listening: activity.totals.listening,
    writing: activity.totals.writing,
    speaking: activity.totals.speaking,
    goalReachedToday: activity.today.words >= activity.goal,
  }
}

export async function getUnlockedBadges() {
  const stats = await getStats()
  return ACHIEVEMENTS.filter((a) => a.check(stats)).map((a) => a.id)
}

// Asosiy funksiya: XP qo'shadi va kerak bo'lsa bildirishnoma ko'rsatadi
export async function reward(amount, { silent = false, label } = {}) {
  if (amount <= 0) return
  const before = (await getActivitySummary()).totals.xp
  await logActivity('xp', amount)
  const after = before + amount

  // Kichik mukofotlar (masalan, +2 XP) har safar ko'rsatilmaydi — chalg'itmasligi uchun
  if (!silent && amount >= 10) toast({ kind: 'xp', title: tr("+{amount} XP", { amount }), text: label })

  const lvlBefore = levelFromXP(before).level
  const lvlAfter = levelFromXP(after).level
  if (lvlAfter > lvlBefore) toast({ kind: 'level', title: tr("Level {lvlAfter}!", { lvlAfter }), text: tr("Yangi darajaga chiqdingiz 🎉") })

  await checkAchievements()
  // Menyudagi XP/streak ko'rsatkichlari yangilanishi uchun
  window.dispatchEvent(new Event('linguaup:progress'))
}

// Yangi ochilgan nishonlarni topib, bir marta bildiradi
export async function checkAchievements() {
  const stats = await getStats()
  const seen = new Set(readJSON(SEEN_KEY, []))
  for (const a of ACHIEVEMENTS) {
    if (!seen.has(a.id) && a.check(stats)) {
      seen.add(a.id)
      toast({ kind: 'badge', title: `${a.icon} ${tr(a.title)}`, text: tr(a.text) })
    }
  }
  writeJSON(SEEN_KEY, [...seen])
}
