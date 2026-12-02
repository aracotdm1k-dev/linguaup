import { Link } from 'react-router-dom'
import PageHeader from '../../components/ui/PageHeader'
import Card from '../../components/ui/Card'
import Icon from '../../components/ui/Icon'
import ProgressBar from '../../components/ui/ProgressBar'
import LevelPicker from '../../components/flashcards/LevelPicker'
import { LEVEL_INFO } from '../../data/words'
import { useLevel } from '../../hooks/useLevel'
import { useAsync } from '../../hooks/useAsync'
import { getVocabStats } from '../../services/vocabService'
import { getBestTimes } from '../../services/gameService'
import { formatTime } from '../../utils/quiz'
import { useT } from '../../hooks/useT'
import { tx } from '../../i18n/core'

const MODES = [
  { to: '/words/cards', icon: 'cards', color: 'bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400', title: tx("Kartalar"), text: tx("Aylanuvchi kartalar va spaced repetition — asosiy yodlash usuli") },
  { to: '/words/quiz', icon: 'test', color: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400', title: 'Test', text: tx("To'g'ri tarjimani tanlang — 10 ta savol, javoblar ketma-ketligi (streak)") },
  { to: '/words/spell', icon: 'pen', color: 'bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400', title: tx("Yozish"), text: tx("Tarjimaga qarab inglizcha so'zni yozing — imloni mustahkamlaydi") },
  { to: '/words/match', icon: 'bolt', color: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400', title: tx("Moslashtirish"), text: tx("6 juft so'zni vaqtga qarshi moslashtiring va rekordingizni yangilang") },
]

export default function WordsHub() {
  const { t } = useT()
  const [level, setLevel] = useLevel()
  const { data } = useAsync(() => Promise.all([getVocabStats(), getBestTimes()]), [])
  const [stats, best] = data ?? [null, {}]
  const s = stats?.byLevel[level]

  return (
    <div className="space-y-5">
      <PageHeader title={t("So'zlar")} subtitle={t("Darajani tanlang va o'zingizga qulay usulda o'rganing")} />

      <LevelPicker value={level} onChange={setLevel} stats={stats?.byLevel} />

      {s && (
        <Card className="!p-4">
          <div className="mb-2 flex justify-between text-sm">
            <span className="font-semibold">
              {level} · {t(LEVEL_INFO[level].name)}
            </span>
            <span className="text-slate-500 dark:text-slate-400">
              {s.learned}/{s.total} {t("yodlangan ·")} {s.mastered} {t("mustahkam")}
            </span>
          </div>
          <ProgressBar value={s.learned} max={s.total} />
        </Card>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {MODES.map((m) => (
          <Link key={m.to} to={m.to} className="group">
            <Card className="flex h-full items-start gap-4 transition group-hover:-translate-y-0.5 group-hover:shadow-md">
              <div className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl ${m.color}`}>
                <Icon name={m.icon} />
              </div>
              <div>
                <h3 className="font-bold">{t(m.title)}</h3>
                <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{t(m.text)}</p>
                {m.to === '/words/match' && best[level] != null && (
                  <p className="mt-1 text-xs font-semibold text-amber-600">{t("Rekord ({level}): {time}", { level, time: formatTime(best[level]) })}</p>
                )}
              </div>
            </Card>
          </Link>
        ))}
      </div>

      <Link to="/dictionary" className="flex items-center justify-between rounded-2xl border border-dashed border-slate-300 p-4 text-sm font-semibold hover:border-brand-400 dark:border-slate-700">
        <span>{t("⭐ Mening lug'atim — barcha so'zlarni qidirish va saqlanganlar")}</span>
        <Icon name="arrowRight" className="h-4 w-4" />
      </Link>
    </div>
  )
}
