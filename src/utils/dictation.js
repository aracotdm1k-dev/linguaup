// ─────────────────────────────────────────────────────────────
// Diktant tekshiruvi: kutilgan gap va yozilgan javobni so'zma-so'z
// solishtiramiz. LCS (eng uzun umumiy ketma-ketlik) algoritmi qaysi
// so'zlar to'g'ri, qaysilari tushib qolganini topadi — tartib ham hisobga olinadi.
// ─────────────────────────────────────────────────────────────

// "It's cold!" → ["it's", "cold"]  (tinish belgilari va katta harflar e'tiborsiz)
export function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[^a-z0-9'°\s-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
}

export function compareSentence(expected, typed) {
  const a = tokenize(expected)
  const b = tokenize(typed)
  // dp[i][j] — a[i..] va b[j..] uchun LCS uzunligi
  const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0))
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1])
    }
  }
  // Orqaga yurib, har bir kutilgan so'z topildimi — belgilaymiz
  const words = []
  let i = 0
  let j = 0
  while (i < a.length) {
    if (j < b.length && a[i] === b[j]) {
      words.push({ text: a[i], ok: true })
      i++
      j++
    } else if (j < b.length && dp[i][j + 1] >= dp[i + 1][j]) {
      j++ // yozilgan ortiqcha so'z
    } else {
      words.push({ text: a[i], ok: false })
      i++
    }
  }
  const hits = words.filter((w) => w.ok).length
  const extra = b.length - hits
  return { words, accuracy: Math.round((hits / a.length) * 100), perfect: hits === a.length && extra === 0 }
}
