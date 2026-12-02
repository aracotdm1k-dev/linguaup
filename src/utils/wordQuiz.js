import { shuffle } from './srs'
import { wordMeaning } from './wordText'

// So'zlar ro'yxatidan "tarjimani tanlang" savollarini yasaydi.
// Yo'nalish almashinadi: inglizcha → o'zbekcha, o'zbekcha → inglizcha.
export function buildWordQuiz(words, count = 10, lang = 'uz') {
  const picked = shuffle(words).slice(0, count)
  return picked.map((w, i) => {
    const toUzbek = i % 2 === 0
    const distractors = shuffle(words.filter((x) => x.id !== w.id)).slice(0, 3)
    const options = shuffle([w, ...distractors])
    return {
      word: w,
      prompt: toUzbek ? w.word : wordMeaning(w, lang),
      promptLang: toUzbek ? 'en' : lang,
      options: options.map((o) => ({ id: o.id, text: toUzbek ? wordMeaning(o, lang) : o.word })),
      answerId: w.id,
    }
  })
}

// Misol gapda so'zni "____" bilan yashiradi (works, decided kabi shakllarni ham).
// Topilmasa null — unda misol ko'rsatilmaydi, aks holda javob ochilib qoladi.
export function blankExample(word) {
  const base = word.word.split(' ')[0].replace(/e$/, '')
  const re = new RegExp(`\\b${base}[a-z]*(\\s+on)?\\b`, 'i')
  return re.test(word.example) ? word.example.replace(re, '_____') : null
}

// Yozilgan javobni tekshirish: katta-kichik harf va ortiqcha bo'shliqlar hisobga olinmaydi
export const normalize = (s) => s.trim().toLowerCase().replace(/\s+/g, ' ')
