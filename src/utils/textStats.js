// ─────────────────────────────────────────────────────────────
// Essay tahlili (sun'iy intellektsiz, oddiy hisob-kitob):
// so'zlar, gaplar, xatboshilar, bog'lovchilar va eng ko'p takrorlangan so'zlar.
// ─────────────────────────────────────────────────────────────
const LINKERS = [
  'however', 'moreover', 'furthermore', 'in addition', 'therefore', 'consequently', 'as a result',
  'for example', 'for instance', 'on the other hand', 'nevertheless', 'although', 'whereas',
  'in conclusion', 'to sum up', 'overall', 'firstly', 'secondly', 'finally', 'because', 'despite',
]

// Takrorlanishini hisoblamaydigan juda ko'p uchraydigan so'zlar
const STOP = new Set(
  'the a an and or but to of in on at for with is are was were be been it this that they them their there these those as by from i you he she we my your our his her its not do does did have has had can will would should could more most than so if also very which who what when'.split(' '),
)

export const countWords = (text) => (text.trim().match(/[A-Za-z0-9'’-]+/g) || []).length

export function analyzeText(text) {
  const lower = text.toLowerCase()
  const words = lower.match(/[a-z'’-]+/g) || []
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 2)
  const paragraphs = text.split(/\n\s*\n/).filter((p) => p.trim()).length

  const linkersUsed = LINKERS.filter((l) => new RegExp(`\\b${l}\\b`).test(lower))

  const freq = {}
  for (const w of words) if (w.length > 3 && !STOP.has(w)) freq[w] = (freq[w] ?? 0) + 1
  const repeated = Object.entries(freq)
    .filter(([, n]) => n >= 4)
    .sort((x, y) => y[1] - x[1])
    .slice(0, 5)

  return {
    words: countWords(text),
    sentences: sentences.length,
    paragraphs,
    avgSentence: sentences.length ? Math.round(words.length / sentences.length) : 0,
    linkersUsed,
    repeated,
    uniqueRatio: words.length ? Math.round((new Set(words).size / words.length) * 100) : 0,
  }
}
