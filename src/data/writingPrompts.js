import { tx } from '../i18n/core'

// ─────────────────────────────────────────────────────────────
// Writing mavzulari — IELTS uslubida, LinguaUp uchun original yozilgan.
// minWords: Task 2 — 250, General Training xat (Task 1) — 150.
// ─────────────────────────────────────────────────────────────
export const writingPrompts = [
  {
    id: 'online-learning',
    task: 'Task 2',
    type: 'Opinion',
    minWords: 250,
    minutes: 40,
    title: tx("Onlayn ta'lim"),
    prompt:
      'Some people believe that online courses will soon replace traditional classrooms. To what extent do you agree or disagree?',
    tip: tx("Fikringizni kirishda aniq ayting (agree / disagree / partly) va har bir asosiy xatboshida bitta sabab + misol keltiring."),
  },
  {
    id: 'city-traffic',
    task: 'Task 2',
    type: 'Problem & Solution',
    minWords: 250,
    minutes: 40,
    title: tx("Shahardagi tirbandlik"),
    prompt:
      'Traffic congestion is becoming a serious problem in many large cities. What are the main causes of this problem, and what measures could be taken to solve it?',
    tip: tx("Ikki qism bor: sabablar (causes) va yechimlar (solutions). Har biriga alohida xatboshi ajrating."),
  },
  {
    id: 'young-jobs',
    task: 'Task 2',
    type: 'Discussion',
    minWords: 250,
    minutes: 40,
    title: tx("Talabalar va ish"),
    prompt:
      'Some people think that university students should work part-time while studying, while others believe they should focus only on their studies. Discuss both views and give your own opinion.',
    tip: tx("Ikkala fikrni ham muhokama qiling, so'ng xulosada o'z fikringizni aniq bildiring."),
  },
  {
    id: 'technology-family',
    task: 'Task 2',
    type: 'Advantages & Disadvantages',
    minWords: 250,
    minutes: 40,
    title: tx("Texnologiya va oila"),
    prompt:
      'Smartphones and social media have changed the way families communicate. Do the advantages of this development outweigh the disadvantages?',
    tip: tx("Savol 'outweigh' bilan tugaydi — qaysi tomon og'irroq ekanini aniq ayting, faqat ro'yxat bermang."),
  },
  {
    id: 'tourism-local',
    task: 'Task 2',
    type: 'Opinion',
    minWords: 250,
    minutes: 40,
    title: tx("Turizm va mahalliy madaniyat"),
    prompt:
      'International tourism brings many economic benefits, but some say it damages local culture and the environment. To what extent do you agree that the benefits are greater than the problems?',
    tip: tx("Samarqand yoki Buxoro kabi tanish misollardan foydalaning — bu fikringizni ishonarli qiladi."),
  },
  {
    id: 'letter-neighbour',
    task: 'Task 1 (GT)',
    type: 'Letter',
    minWords: 150,
    minutes: 20,
    title: tx("Qo'shniga xat"),
    prompt:
      'Your neighbour has been making a lot of noise late at night. Write a letter to your neighbour. In your letter: describe the problem, explain how it is affecting you, and suggest a solution.',
    tip: tx("Uchala bandga ham javob bering. Ohang — do'stona, lekin aniq. 'Dear ...' bilan boshlang."),
  },
]

// Foydali bog'lovchi iboralar (linking words) — guruhlarga ajratilgan
export const linkingPhrases = [
  { group: tx("Fikr bildirish"), items: ['In my opinion,', 'I strongly believe that', 'From my perspective,'] },
  { group: tx("Qo'shimcha"), items: ['Furthermore,', 'In addition,', 'Moreover,'] },
  { group: tx("Qarama-qarshi"), items: ['However,', 'On the other hand,', 'Nevertheless,', 'Although'] },
  { group: tx("Misol"), items: ['For example,', 'For instance,', 'such as'] },
  { group: tx("Sabab-natija"), items: ['As a result,', 'Therefore,', 'This is because', 'Consequently,'] },
  { group: tx("Xulosa"), items: ['In conclusion,', 'To sum up,', 'Overall,'] },
]

// IELTS baholash mezonlari asosidagi o'z-o'zini tekshirish ro'yxati
export const selfChecklist = [
  { id: 'answer', group: tx("Task Response"), text: tx("Savolning barcha qismlariga javob berdim") },
  { id: 'position', group: tx("Task Response"), text: tx("Fikrim kirish va xulosada aniq ko'rinadi") },
  { id: 'paragraphs', group: tx("Coherence"), text: tx("4–5 ta xatboshi: kirish, 2–3 asosiy qism, xulosa") },
  { id: 'linking', group: tx("Coherence"), text: tx("Bog'lovchi so'zlarni o'rinli ishlatdim") },
  { id: 'vocab', group: tx("Lexical Resource"), text: tx("Bir xil so'zni ko'p takrorlamadim, sinonimlar ishlatdim") },
  { id: 'grammar', group: tx("Grammar"), text: tx("Murakkab gaplar (because, although, which) bor") },
  { id: 'check', group: tx("Grammar"), text: tx("Oxirida imlo va artikllarni tekshirdim") },
]
