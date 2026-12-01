import { shuffle } from './srs'

// Har bir urinishda variantlar tartibini aralashtiramiz
// (to'g'ri javob doim bir joyda turib qolmasligi uchun)
// va to'g'ri javob indeksini qayta hisoblaymiz.
export function prepareQuestions(questions) {
  return questions.map((q, i) => {
    const order = shuffle(q.options.map((_, idx) => idx))
    return {
      ...q,
      id: q.id ?? i,
      options: order.map((idx) => q.options[idx]),
      answer: order.indexOf(q.answer),
    }
  })
}

// Javoblarni tekshirib, natija va har bir savol tahlilini qaytaradi
export function grade(questions, answers) {
  const details = questions.map((q, i) => ({
    ...q,
    selected: answers[i],
    isCorrect: answers[i] === q.answer,
  }))
  const correct = details.filter((d) => d.isCorrect).length
  const total = questions.length
  return { correct, total, percent: Math.round((correct / total) * 100), details }
}

// 125 → "2:05"
export function formatTime(sec) {
  const m = Math.floor(sec / 60)
  const s = String(sec % 60).padStart(2, '0')
  return `${m}:${s}`
}
