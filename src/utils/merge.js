// ─────────────────────────────────────────────────────────────
// Ikki ma'lumot to'plamini birlashtirish (bir akkaunt ikki qurilmada ishlatilganda).
// Qoida: hech narsa yo'qolmasligi kerak — natijalar birlashtiriladi,
// bir xil narsa ikki joyda bo'lsa, "yaxshisi" olinadi.
//
// a — mahalliy, b — serverdagi. Ikkalasi ham { kalit: JSON-matn } ko'rinishida.
// ─────────────────────────────────────────────────────────────
const parse = (s, fallback) => {
  try {
    return s == null ? fallback : JSON.parse(s)
  } catch {
    return fallback
  }
}

const union = (x = [], y = []) => [...new Set([...x, ...y])]

// id bo'yicha birlashtirish (testlar, essaylar), sanasi bo'yicha tartiblash
const unionById = (x = [], y = []) => {
  const map = new Map()
  for (const item of [...x, ...y]) if (item?.id != null && !map.has(item.id)) map.set(item.id, item)
  return [...map.values()].sort((p, q) => (p.date ?? 0) - (q.date ?? 0))
}

// Har bir kalit uchun o'z qoidasi
const rules = {
  // kunlik faollik: har kun va har maydon bo'yicha eng kattasi
  activity: (a, b) => {
    const days = {}
    for (const src of [a?.days ?? {}, b?.days ?? {}]) {
      for (const [date, d] of Object.entries(src)) {
        days[date] ??= {}
        for (const [field, n] of Object.entries(d)) days[date][field] = Math.max(days[date][field] ?? 0, n ?? 0)
      }
    }
    return { goal: b?.goal ?? a?.goal ?? 10, days }
  },
  // so'zlar: har bir so'zning eng oxirgi ko'rilgan holati
  'vocab-progress': (a = {}, b = {}) => {
    const out = { ...a }
    for (const [id, st] of Object.entries(b)) {
      const mine = out[id]
      if (!mine || (st.lastReviewed ?? 0) > (mine.lastReviewed ?? 0)) out[id] = st
    }
    return out
  },
  'saved-words': (a, b) => union(a, b),
  'badges-seen': (a, b) => union(a, b),
  'test-results': (a, b) => unionById(a, b),
  'placement-results': (a, b) => unionById(a, b),
  'writing-essays': (a, b) => unionById(a, b),
  // qoralama: uzunroq matn yutadi
  'writing-drafts': (a = {}, b = {}) => {
    const out = { ...a }
    for (const [id, text] of Object.entries(b)) if (!out[id] || text.length > out[id].length) out[id] = text
    return out
  },
  // o'yin rekordi: eng kichik vaqt
  'match-best': (a = {}, b = {}) => {
    const out = { ...a }
    for (const [lvl, sec] of Object.entries(b)) out[lvl] = out[lvl] == null ? sec : Math.min(out[lvl], sec)
    return out
  },
  // profil: serverdagi to'ldirilgan qiymatlar ustun, bo'sh joylar mahalliydan to'ldiriladi
  profile: (a = {}, b = {}) => {
    const out = { ...a }
    for (const [k, v] of Object.entries(b)) if (v !== '' && v != null) out[k] = v
    out.onboarded = Boolean(a.onboarded || b.onboarded)
    return out
  },
}

export function mergeData(a = {}, b = {}) {
  const out = {}
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const rule = rules[key]
    if (!rule || a[key] == null || b[key] == null) out[key] = b[key] ?? a[key] // bittasida bo'lsa — o'sha
    else out[key] = JSON.stringify(rule(parse(a[key]), parse(b[key])))
  }
  return out
}
