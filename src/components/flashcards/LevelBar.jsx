import { LEVELS } from '../../data/words'
import { useT } from '../../hooks/useT'

// Ixcham daraja tanlagich (rejim sahifalarining tepasida)
export default function LevelBar({ value, onChange }) {
  const { t } = useT()
  return (
    <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800" role="radiogroup" aria-label={t("Daraja")}>
      {LEVELS.map((l) => (
        <button
          key={l}
          type="button"
          role="radio"
          aria-checked={l === value}
          onClick={() => onChange(l)}
          className={`rounded-lg px-2.5 py-1 text-xs font-bold transition sm:px-3 sm:text-sm ${
            l === value ? 'bg-white text-brand-700 shadow-sm dark:bg-slate-700 dark:text-brand-300' : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          {l}
        </button>
      ))}
    </div>
  )
}
