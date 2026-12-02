import { Link } from 'react-router-dom'
import Card from '../ui/Card'
import Icon from '../ui/Icon'
import { TEST_TYPES } from '../../data/practiceTests'
import { useT } from '../../hooks/useT'

// Testlar ro'yxatidagi bitta karta
export default function TestCard({ test, best }) {
  const { t } = useT()
  const type = TEST_TYPES[test.type]
  return (
    <Link to={`/practice/${test.id}`} className="group block focus:outline-none">
      <Card className="h-full transition group-hover:-translate-y-0.5 group-hover:shadow-md group-focus-visible:ring-2 group-focus-visible:ring-brand-500">
        <div className="flex items-center justify-between text-xs font-semibold">
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {type.emoji} {t(type.label)}
          </span>
          <span className="text-brand-600 dark:text-brand-400">{test.level}</span>
        </div>
        <h3 className="mt-3 font-bold">{t(test.title)}</h3>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{t(test.description)}</p>
        <div className="mt-4 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span className="flex items-center gap-1">
            <Icon name="clock" className="h-4 w-4" />
            {Math.round(test.duration / 60)} {t("daq ·")} {test.questions.length} {t("savol")}
          </span>
          {best != null ? (
            <span
              className={`rounded-full px-2 py-0.5 font-semibold ${
                best >= 80
                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                  : 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
              }`}
            >
              {t("Eng yaxshi:")} {best}%
            </span>
          ) : (
            <span>{t("Hali topshirilmagan")}</span>
          )}
        </div>
      </Card>
    </Link>
  )
}
