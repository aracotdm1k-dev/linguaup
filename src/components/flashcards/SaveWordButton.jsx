import { useEffect, useState } from 'react'
import { getSavedWords, toggleSavedWord } from '../../services/vocabService'
import { useT } from '../../hooks/useT'

// "Lug'atimga saqlash" yulduzcha tugmasi
export default function SaveWordButton({ wordId, className = '', onChange }) {
  const { t } = useT()
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    getSavedWords().then((list) => setSaved(list.includes(wordId)))
  }, [wordId])

  return (
    <button
      type="button"
      onClick={async (e) => {
        e.stopPropagation()
        const next = await toggleSavedWord(wordId)
        setSaved(next)
        onChange?.(next)
      }}
      className={`rounded-full p-2 transition hover:bg-amber-50 dark:hover:bg-amber-500/10 ${
        saved ? 'text-amber-500' : 'text-slate-400'
      } ${className}`}
      aria-pressed={saved}
      aria-label={saved ? t("Lug'atimdan olib tashlash") : t("Lug'atimga saqlash")}
      title={saved ? t("Lug'atimda saqlangan") : t("Lug'atimga saqlash")}
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
        <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9z" />
      </svg>
    </button>
  )
}
