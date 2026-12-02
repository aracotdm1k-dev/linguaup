import ProgressBar from '../ui/ProgressBar'
import { useT } from '../../hooks/useT'

// Kunlik maqsad ko'rsatkichi (flashcards va dashboard sahifalarida ishlatiladi)
export default function DailyGoal({ done, goal, compact = false }) {
  const { t } = useT()
  const reached = done >= goal
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-sm">
        <span className="font-medium text-slate-600 dark:text-slate-300">
          {compact ? t("Bugungi maqsad") : t("Bugun yodlangan so'zlar")}
        </span>
        <span className={`font-semibold ${reached ? 'text-emerald-600 dark:text-emerald-400' : ''}`}>
          {done}/{goal} {reached && '✓'}
        </span>
      </div>
      <ProgressBar value={done} max={goal} color={reached ? 'bg-emerald-500' : 'bg-brand-600'} />
    </div>
  )
}
