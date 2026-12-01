// ─────────────────────────────────────────────────────────────
// Nishonlar (achievements). Har biri statistikadan hisoblanadi —
// alohida saqlash shart emas. check(s) true bo'lsa nishon ochiladi.
// s — services/rewardService.js dagi getStats() natijasi.
// ─────────────────────────────────────────────────────────────
export const ACHIEVEMENTS = [
  { id: 'first-word', icon: '🌱', title: 'Birinchi qadam', text: "Birinchi so'zni yodladingiz", check: (s) => s.learned >= 1 },
  { id: 'words-25', icon: '📗', title: "So'z ovchisi", text: "25 ta so'z yodlandi", check: (s) => s.learned >= 25 },
  { id: 'words-100', icon: '📚', title: "Lug'at ustasi", text: "100 ta so'z yodlandi", check: (s) => s.learned >= 100 },
  { id: 'mastered-20', icon: '🧠', title: 'Temir xotira', text: "20 ta so'z mustahkam esda", check: (s) => s.mastered >= 20 },
  { id: 'first-test', icon: '📝', title: 'Sinovchi', text: 'Birinchi testni topshirdingiz', check: (s) => s.tests >= 1 },
  { id: 'perfect', icon: '💯', title: 'Mukammal', text: "Testda 100% natija", check: (s) => s.perfectTests >= 1 },
  { id: 'placement', icon: '🎯', title: "O'zini bilgan", text: 'Daraja testini topshirdingiz', check: (s) => s.placementDone },
  { id: 'streak-3', icon: '🔥', title: 'Olov', text: '3 kun ketma-ket mashq', check: (s) => s.streak >= 3 },
  { id: 'streak-7', icon: '⚡', title: 'Bir hafta!', text: '7 kun ketma-ket mashq', check: (s) => s.streak >= 7 },
  { id: 'listener', icon: '🎧', title: 'Diqqatli tinglovchi', text: "10 ta diktant gapi to'g'ri", check: (s) => s.listening >= 10 },
  { id: 'writer', icon: '✍️', title: 'Yozuvchi', text: 'Birinchi essayni yakunladingiz', check: (s) => s.writing >= 1 },
  { id: 'speaker', icon: '🎤', title: 'Notiq', text: 'Speaking mashqini bajardingiz', check: (s) => s.speaking >= 1 },
  { id: 'xp-500', icon: '⭐', title: 'Yulduz', text: "500 XP to'pladingiz", check: (s) => s.xp >= 500 },
  { id: 'goal', icon: '🏆', title: 'Maqsadga erishdim', text: 'Kunlik maqsad bajarildi', check: (s) => s.goalReachedToday },
]
