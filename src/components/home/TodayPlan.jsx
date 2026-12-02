import { Link } from 'react-router-dom'
import Card from '../ui/Card'
import Icon from '../ui/Icon'
import { useT } from '../../hooks/useT'

// Bugungi reja: 4 ta kichik vazifa. Bajarilganlari yashil belgilanadi.
export default function TodayPlan({ today, goal, dueCount }) {
  const { t } = useT()
  const tasks = [
    {
      to: '/words/cards',
      icon: 'cards',
      title: t("So'z yodlash"),
      text: dueCount > 0 ? t("{dueCount} ta so'z takrorlashni kutyapti", { dueCount }) : t("Kunlik maqsad: {goal} ta so'z", { goal }),
      done: today.words >= goal,
      progress: `${Math.min(today.words, goal)}/${goal}`,
    },
    { to: '/practice', icon: 'test', title: t("Bitta test"), text: t("Grammatika, lug'at yoki reading"), done: today.tests >= 1 },
    { to: '/listening', icon: 'headphones', title: t("Listening diktant"), text: t("5 ta gapni eshitib yozing"), done: today.listening >= 5, progress: `${Math.min(today.listening, 5)}/5` },
    { to: '/speaking', icon: 'mic', title: 'Speaking', text: t("Bitta savolga 1 daqiqa javob"), done: today.speaking >= 1 },
  ]
  const doneCount = tasks.filter((t) => t.done).length

  return (
    <Card>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-bold">{t("Bugungi reja")}</h2>
        <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
          {doneCount}/{tasks.length}
        </span>
      </div>
      <ul className="space-y-2">
        {tasks.map((t) => (
          <li key={t.title}>
            <Link
              to={t.to}
              className={`flex items-center gap-3 rounded-xl p-3 ring-1 transition hover:ring-brand-300 ${
                t.done
                  ? 'bg-emerald-50 ring-emerald-200 dark:bg-emerald-500/10 dark:ring-emerald-500/30'
                  : 'ring-slate-200 dark:ring-slate-800'
              }`}
            >
              <span
                className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${
                  t.done ? 'bg-emerald-500 text-white' : 'bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400'
                }`}
              >
                <Icon name={t.done ? 'check' : t.icon} className="h-[18px] w-[18px]" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold">{t.title}</span>
                <span className="block truncate text-xs text-slate-500 dark:text-slate-400">{t.text}</span>
              </span>
              {t.progress && <span className="text-xs font-semibold tabular-nums text-slate-500">{t.progress}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  )
}
