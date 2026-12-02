import { tx } from '../i18n/core'

// ─────────────────────────────────────────────────────────────
// Daraja aniqlash testi: 20 ta savol (grammatika + lug'at).
// Savollar osondan qiyinga: har bir darajadan 4 tadan (A1 → C1).
// Barcha savollar LinguaUp uchun original yozilgan.
// ─────────────────────────────────────────────────────────────

export const PLACEMENT_DURATION = 15 * 60

export const placementQuestions = [
  // ── A1 ──
  { level: 'A1', question: 'My sister ___ a doctor.', options: ['is', 'are', 'am', 'be'], answer: 0,
    explanation: tx("He/she/it bilan 'to be' fe'li — is.") },
  { level: 'A1', question: 'There ___ two cats in the garden.', options: ['is', 'are', 'be', 'am'], answer: 1,
    explanation: tx("Ko'plik (two cats) bilan — There are.") },
  { level: 'A1', question: "Choose the opposite of 'hot'.", options: ['big', 'cold', 'new', 'tall'], answer: 1,
    explanation: tx("hot (issiq) ↔ cold (sovuq).") },
  { level: 'A1', question: 'I usually have breakfast ___ 8 o\'clock.', options: ['in', 'on', 'at', 'by'], answer: 2,
    explanation: tx("Aniq soat bilan 'at' ishlatiladi: at 8 o'clock. Kunlar bilan 'on', oylar bilan 'in'.") },

  // ── A2 ──
  { level: 'A2', question: 'We ___ football yesterday.', options: ['play', 'played', 'playing', 'plays'], answer: 1,
    explanation: tx("'yesterday' — o'tgan zamon, Past Simple: played.") },
  { level: 'A2', question: 'This book is ___ than that one.', options: ['interesting', 'more interesting', 'most interesting', 'interestinger'], answer: 1,
    explanation: tx("Uzun sifatlarda qiyosiy daraja 'more + sifat + than' bilan yasaladi.") },
  { level: 'A2', question: "Can I ___ your pen? I'll give it back soon.", options: ['lend', 'borrow', 'keep', 'take off'], answer: 1,
    explanation: tx("borrow — birovdan vaqtincha olmoq. lend — birovga vaqtincha bermoq.") },
  { level: 'A2', question: "She's very ___ after the long journey, so she's going to bed.", options: ['tiring', 'tired', 'hungry', 'noisy'], answer: 1,
    explanation: tx("Odamning holati -ed sifat bilan: tired (charchagan). tiring — charchatadigan (narsa).") },

  // ── B1 ──
  { level: 'B1', question: 'I have known her ___ ten years.', options: ['since', 'for', 'during', 'ago'], answer: 1,
    explanation: tx("Davomiylik (ten years) bilan 'for', boshlanish nuqtasi bilan 'since'.") },
  { level: 'B1', question: 'If it rains on Sunday, we ___ the picnic.', options: ['would cancel', 'will cancel', 'cancelled', 'cancel to'], answer: 1,
    explanation: tx("First conditional: If + Present Simple, will + fe'l.") },
  { level: 'B1', question: 'Speaking English is a big ___ when you look for a job.', options: ['advice', 'adventure', 'advantage', 'attention'], answer: 2,
    explanation: tx("advantage — afzallik. advice — maslahat, adventure — sarguzasht.") },
  { level: 'B1', question: 'The museum ___ in 1995.', options: ['built', 'was built', 'has built', 'is building'], answer: 1,
    explanation: tx("Muzey o'zi qurmagan, uni qurishgan — Passive: was built.") },

  // ── B2 ──
  { level: 'B2', question: 'If I ___ about the meeting, I would have come.', options: ['knew', 'had known', 'have known', 'would know'], answer: 1,
    explanation: tx("Third conditional: If + Past Perfect (had known), would have + V3.") },
  { level: 'B2', question: 'There has been a ___ increase in prices this year.', options: ['significance', 'significantly', 'significant', 'signify'], answer: 2,
    explanation: tx("Ot (increase) oldidan sifat kerak: significant.") },
  { level: 'B2', question: 'She is used to ___ up early for work.', options: ['get', 'getting', 'got', 'have got'], answer: 1,
    explanation: tx("be used to + -ing — biror narsaga o'rganib qolgan bo'lmoq: is used to getting up.") },
  { level: 'B2', question: 'Lack of money was the main ___ to starting the business.', options: ['opportunity', 'obstacle', 'approach', 'evidence'], answer: 1,
    explanation: tx("obstacle to — ...ga to'siq. Mantiqan pul yetishmasligi to'siq bo'ladi.") },

  // ── C1 ──
  { level: 'C1', question: 'Not only ___ late, but he also forgot his notes.', options: ['he arrived', 'did he arrive', 'he did arrive', 'arrived he'], answer: 1,
    explanation: tx("'Not only' gap boshida kelsa inversiya bo'ladi: Not only + did + ega + fe'l.") },
  { level: 'C1', question: 'The new measures are intended to ___ traffic congestion in the city centre.', options: ['exacerbate', 'alleviate', 'deteriorate', 'undermine'], answer: 1,
    explanation: tx("alleviate — yengillashtirmoq. 'intended to' (maqsad) bilan faqat ijobiy ma'no mos.") },
  { level: 'C1', question: 'Had I known the truth, I ___ differently.', options: ['will act', 'had acted', 'would have acted', 'acted'], answer: 2,
    explanation: tx("'Had I known' = 'If I had known' (inversiyali third conditional) → would have + V3.") },
  { level: 'C1', question: 'Her explanation was so ___ that nobody was sure what she meant.', options: ['coherent', 'ambiguous', 'meticulous', 'tangible'], answer: 1,
    explanation: tx("ambiguous — noaniq, ikki ma'noli. Natija 'nobody was sure' shuni ko'rsatadi.") },
]
