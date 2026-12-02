import { Link } from 'react-router-dom'
import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Icon from '../components/ui/Icon'
import { writingPrompts } from '../data/writingPrompts'
import { useAsync } from '../hooks/useAsync'
import { getEssays } from '../services/writingService'
import { shortDate } from '../utils/date'
import { useT } from '../hooks/useT'

export default function WritingList() {
  const { t } = useT()
  const { data: essays } = useAsync(() => getEssays(), [])

  return (
    <div className="space-y-6">
      <PageHeader title={t("Writing")} subtitle={t("IELTS uslubidagi mavzular: taymer, so'z sanagich va avtomatik tahlil")} />

      <div className="grid gap-3 sm:grid-cols-2">
        {writingPrompts.map((p) => {
          const count = essays?.filter((e) => e.promptId === p.id).length ?? 0
          return (
            <Link key={p.id} to={`/writing/${p.id}`} className="group">
              <Card className="h-full transition group-hover:-translate-y-0.5 group-hover:shadow-md">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="rounded-full bg-violet-50 px-2.5 py-1 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300">
                    {p.task} · {p.type}
                  </span>
                  <span className="flex items-center gap-1 text-slate-400">
                    <Icon name="clock" className="h-3.5 w-3.5" /> {p.minutes} {t("daq")}
                  </span>
                </div>
                <h3 className="mt-3 font-bold">{t(p.title)}</h3>
                <p className="mt-1 line-clamp-3 text-sm text-slate-500 dark:text-slate-400" lang="en">
                  {p.prompt}
                </p>
                {count > 0 && <p className="mt-2 text-xs font-semibold text-emerald-600">✓ {count} {t("marta yozilgan")}</p>}
              </Card>
            </Link>
          )
        })}
      </div>

      {essays?.length > 0 && (
        <Card>
          <h2 className="mb-2 font-bold">{t("Yozgan essaylarim")}</h2>
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {[...essays].reverse().map((e) => (
              <li key={e.id}>
                <details className="group py-3">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm">
                    <span className="font-medium">{e.title}</span>
                    <span className="shrink-0 text-xs text-slate-400">
                      {e.words} {t("so'z ·")} {shortDate(e.date)}
                    </span>
                  </summary>
                  <p className="mt-3 whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm leading-relaxed dark:bg-slate-800" lang="en">
                    {e.text}
                  </p>
                </details>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  )
}
