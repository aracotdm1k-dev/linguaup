import { LEVELS, LEVEL_INFO } from '../../data/words'
import { useT } from '../../hooks/useT'

// Daraja tanlash tugmalari. stats — har bir daraja bo'yicha nechta so'z yodlangani.
export default function LevelPicker({ value, onChange, stats }) {
  const { t } = useT()
  return (
    <div className="grid grid-cols-5 gap-2" role="radiogroup" aria-label={t("Darajani tanlang")}>
      {LEVELS.map((level) => {
        const active = level === value
        const s = stats?.[level]
        return (
          <button
            key={level}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(level)}
            className={`rounded-xl px-2 py-2.5 text-center transition ${
              active
                ? 'bg-brand-600 text-white shadow-md shadow-brand-600/20'
                : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:ring-brand-300 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-800'
            }`}
          >
            <span className="block text-base font-bold">{level}</span>
            <span className={`block text-[10px] sm:text-xs ${active ? 'text-brand-100' : 'text-slate-400'}`}>
              {s ? `${s.learned}/${s.total}` : t(LEVEL_INFO[level].name)}
            </span>
          </button>
        )
      })}
    </div>
  )
}
