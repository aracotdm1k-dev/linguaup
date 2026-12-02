import i18n from '../data/wordsI18n'

// So'zning tanlangan tildagi ma'nosi. Uzbekcha — words.js dagi tarjima,
// ruscha — tarjima, inglizcha — qisqa izoh. Topilmasa o'zbekcha qaytadi.
export function wordMeaning(word, lang) {
  if (lang === 'ru') return i18n[word.word]?.[0] ?? word.translation
  if (lang === 'en') return i18n[word.word]?.[1] ?? word.translation
  return word.translation
}
