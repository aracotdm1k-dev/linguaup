import { useT } from '../../hooks/useT'

const OPTIONS = [5, 10, 15, 20, 30]

// Kunlik maqsadni tanlash (so'zlar soni)
export default function GoalPicker({ value, onChange }) {
  const { t } = useT()
  return (
    <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={t("Kunlik maqsad")}>
      {OPTIONS.map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          onClick={() => onChange(n)}
          className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
            value === n
              ? 'bg-brand-600 text-white'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
          }`}
        >
          {n}
        </button>
      ))}
    </div>
  )
}
