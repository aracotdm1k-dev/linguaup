import { tx } from '../i18n/core'

// ─────────────────────────────────────────────────────────────
// Nishonlar (achievements). Har biri statistikadan hisoblanadi —
// alohida saqlash shart emas. check(s) true bo'lsa nishon ochiladi.
// s — services/rewardService.js dagi getStats() natijasi.
// ─────────────────────────────────────────────────────────────
export const ACHIEVEMENTS = [
  { id: 'first-word', icon: '🌱', title: tx("Birinchi qadam"), text: tx("Birinchi so'zni yodladingiz"), check: (s) => s.learned >= 1 },
  { id: 'words-25', icon: '📗', title: tx("So'z ovchisi"), text: tx("25 ta so'z yodlandi"), check: (s) => s.learned >= 25 },
  { id: 'words-100', icon: '📚', title: tx("Lug'at ustasi"), text: tx("100 ta so'z yodlandi"), check: (s) => s.learned >= 100 },
  { id: 'mastered-20', icon: '🧠', title: tx("Temir xotira"), text: tx("20 ta so'z mustahkam esda"), check: (s) => s.mastered >= 20 },
  { id: 'first-test', icon: '📝', title: tx("Sinovchi"), text: tx("Birinchi testni topshirdingiz"), check: (s) => s.tests >= 1 },
  { id: 'perfect', icon: '💯', title: tx("Mukammal"), text: tx("Testda 100% natija"), check: (s) => s.perfectTests >= 1 },
  { id: 'placement', icon: '🎯', title: tx("O'zini bilgan"), text: tx("Daraja testini topshirdingiz"), check: (s) => s.placementDone },
  { id: 'streak-3', icon: '🔥', title: tx("Olov"), text: tx("3 kun ketma-ket mashq"), check: (s) => s.streak >= 3 },
  { id: 'streak-7', icon: '⚡', title: tx("Bir hafta!"), text: tx("7 kun ketma-ket mashq"), check: (s) => s.streak >= 7 },
  { id: 'listener', icon: '🎧', title: tx("Diqqatli tinglovchi"), text: tx("10 ta diktant gapi to'g'ri"), check: (s) => s.listening >= 10 },
  { id: 'writer', icon: '✍️', title: tx("Yozuvchi"), text: tx("Birinchi essayni yakunladingiz"), check: (s) => s.writing >= 1 },
  { id: 'speaker', icon: '🎤', title: tx("Notiq"), text: tx("Speaking mashqini bajardingiz"), check: (s) => s.speaking >= 1 },
  { id: 'xp-500', icon: '⭐', title: tx("Yulduz"), text: tx("500 XP to'pladingiz"), check: (s) => s.xp >= 500 },
  { id: 'goal', icon: '🏆', title: tx("Maqsadga erishdim"), text: tx("Kunlik maqsad bajarildi"), check: (s) => s.goalReachedToday },
]
