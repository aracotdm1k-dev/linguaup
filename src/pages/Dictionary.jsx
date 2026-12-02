import { useEffect, useMemo, useState } from 'react'
import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Icon from '../components/ui/Icon'
import SpeakButton from '../components/flashcards/SpeakButton'
import SaveWordButton from '../components/flashcards/SaveWordButton'
import { allWords, LEVELS } from '../data/words'
import { getWordProgress, getSavedWords } from '../services/vocabService'
import { LEARNED_BOX, MASTERED_BOX } from '../utils/srs'
import { useT } from '../hooks/useT'
import { wordMeaning } from '../utils/wordText'

// So'z holati belgisi
function Status({ box }) {
  const { t } = useT()
  if (box == null) return null
  if (box >= MASTERED_BOX) return <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">{t("mustahkam")}</span>
  if (box >= LEARNED_BOX) return <span className="rounded-full bg-brand-100 px-2 py-0.5 text-[10px] font-bold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">{t("yodlangan")}</span>
  return <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">{t("qiyin")}</span>
}

export default function Dictionary() {
  const { t, lang } = useT()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('saved')
  const [progress, setProgress] = useState({})
  const [saved, setSaved] = useState([])

  useEffect(() => {
    getWordProgress().then(setProgress)
    getSavedWords().then((list) => {
      setSaved(list)
      if (list.length === 0) setFilter('all') // saqlanganlar bo'lmasa — hammasini ko'rsatamiz
    })
  }, [])

  // Qidiruv inglizcha so'z va o'zbekcha tarjima bo'yicha ishlaydi
  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    return allWords.filter((w) => {
      if (filter === 'saved' && !saved.includes(w.id)) return false
      if (filter === 'hard' && !(progress[w.id] && progress[w.id].box === 0)) return false
      if (LEVELS.includes(filter) && w.level !== filter) return false
      return !q || w.word.toLowerCase().includes(q) || wordMeaning(w, lang).toLowerCase().includes(q) || w.translation.toLowerCase().includes(q)
    })
  }, [query, filter, saved, progress, lang])

  const filters = [
    ['saved', t("⭐ Saqlangan ({length})", { length: saved.length })],
    ['hard', t("😓 Qiyin")],
    ['all', t("Hammasi")],
    ...LEVELS.map((l) => [l, l]),
  ]

  return (
    <div>
      <PageHeader title={t("Mening lug'atim")} subtitle={t("{length} ta so'z · yulduzcha bilan o'zingizga saqlang", { length: allWords.length })} />

      <div className="relative mb-3">
        <Icon name="search" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("Qidirish: inglizcha yoki o'zbekcha...")}
          aria-label={t("So'z qidirish")}
          className="w-full rounded-2xl border-0 bg-white py-3 pl-12 pr-4 shadow-sm outline-none ring-1 ring-slate-200 focus:ring-2 focus:ring-brand-500 dark:bg-slate-900 dark:ring-slate-800"
        />
      </div>

      <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {filters.map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
              filter === key ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'bg-white text-slate-600 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-800'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <Card className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
          {filter === 'saved' ? t("Hali so'z saqlamagansiz. Kartalarda ⭐ ni bosing.") : filter === 'hard' ? t("Qiyin so'zlar yo'q — barakalla!") : t("Hech narsa topilmadi.")}
        </Card>
      ) : (
        <Card className="!p-0">
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {list.map((w) => (
              <li key={w.id} className="flex items-center gap-2 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold" lang="en">{w.word}</span>
                    <span className="font-mono text-xs text-slate-400">{w.ipa}</span>
                    <span className="text-[10px] font-bold text-slate-400">{w.level}</span>
                    <Status box={progress[w.id]?.box} />
                  </p>
                  <p className="truncate text-sm text-slate-500 dark:text-slate-400">{wordMeaning(w, lang)}</p>
                </div>
                <SpeakButton text={w.word} />
                <SaveWordButton wordId={w.id} onChange={() => getSavedWords().then(setSaved)} />
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  )
}
