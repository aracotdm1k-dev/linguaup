// ─────────────────────────────────────────────────────────────
// Tarjimalarni tekshirish:  node scripts/check-i18n.mjs
// Koddagi barcha t("..."), tr("..."), tx("...") kalitlarini topadi va
// ru/en lug'atlarida yetishmayotganlarini ko'rsatadi.
//   --list   barcha kalitlarni chiqaradi (tarjima qilish uchun)
// ─────────────────────────────────────────────────────────────
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const root = path.resolve('src')
const files = []
const walk = (d) => {
  for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, f.name)
    if (f.isDirectory()) f.name !== 'dict' && walk(p)
    else if (/\.(jsx?|mjs)$/.test(f.name) && !p.includes('i18n/core.js')) files.push(p)
  }
}
walk(root)

// t("..."), t('...'), t(`...`) — birinchi argument oddiy matn bo'lgan chaqiruvlar
const re = /\b(?:t|tr|tx)\(\s*(?:"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'|`((?:[^`\\$]|\\.)*)`)/g
const keys = new Map()
for (const f of files) {
  const src = fs.readFileSync(f, 'utf8')
  for (const m of src.matchAll(re)) {
    const raw = m[1] ?? m[2] ?? m[3]
    const key = raw.replace(/\\'/g, "'").replace(/\\"/g, '"').replace(/\\n/g, '\n')
    if (!keys.has(key)) keys.set(key, path.relative(root, f))
  }
}

if (process.argv.includes('--list')) {
  for (const [k, f] of keys) console.log(`${f}\t${JSON.stringify(k)}`)
  process.exit(0)
}

// Ma'lumot fayllarida (src/data) uchraydigan matnlar ham "ishlatilgan" hisoblanadi
// (masalan, data/moreTests.js dagi L("uz", "ru", "en") qatorlari), shuningdek dinamik kalitlar.
const used = new Set([...keys.keys(), 'Test'])
for (const f of files.filter((f) => f.includes(`${path.sep}data${path.sep}`))) {
  for (const m of fs.readFileSync(f, 'utf8').matchAll(/"((?:[^"\\]|\\.)*)"/g)) {
    try {
      used.add(JSON.parse(`"${m[1]}"`))
    } catch {
      /* e'tiborsiz */
    }
  }
}

let bad = 0
for (const lang of ['ru', 'en']) {
  const dict = (await import(pathToFileURL(path.join(root, 'i18n/dict', `${lang}.js`)).href)).default
  const missing = [...keys.keys()].filter((k) => !(k in dict))
  const unused = Object.keys(dict).filter((k) => !used.has(k))
  console.log(`${lang}: ${keys.size - missing.length}/${keys.size} tarjima qilingan` + (unused.length ? `, ${unused.length} ta ishlatilmaydigan kalit` : ''))
  missing.slice(0, 15).forEach((k) => console.log(`   yo'q: ${JSON.stringify(k)}  (${keys.get(k)})`))
  if (missing.length > 15) console.log(`   ... va yana ${missing.length - 15} ta`)
  bad += missing.length
}
process.exit(bad ? 1 : 0)
