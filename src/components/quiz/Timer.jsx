import Icon from '../ui/Icon'
import { formatTime } from '../../utils/quiz'
import { useT } from '../../hooks/useT'

// Taymer ko'rinishi. Oxirgi 1 daqiqada qizil rangga o'tadi.
export default function Timer({ seconds }) {
  const { t } = useT()
  const urgent = seconds <= 60
  return (
    <div
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold tabular-nums ${
        urgent
          ? 'animate-pulse bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
          : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
      }`}
      role="timer"
      aria-label={t("Qolgan vaqt: {p1}", { p1: formatTime(seconds) })}
    >
      <Icon name="clock" className="h-4 w-4" />
      {formatTime(seconds)}
    </div>
  )
}
