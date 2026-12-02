import { useEffect, useState } from 'react'
import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import ProgressBar from '../components/ui/ProgressBar'
import StatCard from '../components/dashboard/StatCard'
import DailyGoal from '../components/dashboard/DailyGoal'
import GoalPicker from '../components/dashboard/GoalPicker'
import ScoreChart from '../components/dashboard/ScoreChart'
import WeekChart from '../components/dashboard/WeekChart'
import { LEVELS } from '../data/words'
import { TEST_TYPES } from '../data/practiceTests'
import { getVocabStats } from '../services/vocabService'
import { getActivitySummary, setDailyGoal } from '../services/activityService'
import { getTestResults, getLatestPlacement } from '../services/testService'
import { shortDate } from '../utils/date'
import BadgeGrid from '../components/dashboard/BadgeGrid'
import LevelBadge from '../components/layout/LevelBadge'
import { getUnlockedBadges } from '../services/rewardService'
import { levelFromXP } from '../utils/levels'
import { useT } from '../hooks/useT'

export default function Dashboard() {
  const { t } = useT()
  const [data, setData] = useState(null)

  // Barcha servislardan ma'lumotni parallel yuklaymiz
  const load = async () => {
    const [vocab, activity, results, placement, badges] = await Promise.all([
      getVocabStats(),
      getActivitySummary(),
      getTestResults(),
      getLatestPlacement(),
      getUnlockedBadges(),
    ])
    setData({ vocab, activity, results, placement, badges })
  }

  useEffect(() => {
    load()
  }, [])

  const changeGoal = async (goal) => {
    await setDailyGoal(goal)
    load()
  }

  if (!data) return <div className="h-64 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />

  const { vocab, activity, results, placement, badges } = data
  const avg = results.length ? Math.round(results.reduce((s, r) => s + r.percent, 0) / results.length) : null

  return (
    <div className="space-y-6">
      <PageHeader title={t("Natijalar")} subtitle={t("O'sishingizni kuzating va har kuni oz-ozdan mashq qiling.")} />

      {/* Asosiy ko'rsatkichlar */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          icon="🔥"
          label={t("Streak")}
          value={activity.streak}
          hint={activity.streak > 0 ? t("kun ketma-ket") : t("Bugun boshlang!")}
          accent="text-orange-500"
        />
        <StatCard icon="🧠" label={t("Yodlangan so'zlar")} value={vocab.learned} hint={t("{mastered} tasi mustahkam", { mastered: vocab.mastered })} />
        <StatCard icon="📝" label={t("Testlar")} value={results.length} hint={t("topshirilgan")} accent="text-indigo-500" />
        <StatCard
          icon="🎯"
          label={t("O'rtacha natija")}
          value={avg != null ? `${avg}%` : '—'}
          hint={placement ? t("Daraja: {level} · IELTS ~{band}", { level: placement.level, band: placement.band }) : t("Daraja testi topshirilmagan")}
          accent={avg == null ? 'text-slate-400' : avg >= 80 ? 'text-emerald-500' : avg >= 50 ? 'text-amber-500' : 'text-rose-500'}
        />
      </div>

      {/* XP darajasi va nishonlar */}
      <Card>
        <div className="mb-4 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-center">
          <LevelBadge level={levelFromXP(activity.totals.xp)} />
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {t("Jami:")} <b className="text-amber-500">{activity.totals.xp} XP</b> {t("· Bugun: +")}{activity.today.xp}
          </p>
        </div>
        <h2 className="mb-3 font-bold">{t("Nishonlar (")}{badges.length})</h2>
        <BadgeGrid unlocked={badges} />
      </Card>

      <div className="grid gap-4 lg:grid-cols-5">
        {/* Kunlik maqsad */}
        <Card className="lg:col-span-2">
          <h2 className="font-bold">{t("Kunlik maqsad")}</h2>
          <div className="mt-3">
            <DailyGoal done={activity.today.words} goal={activity.goal} />
          </div>
          <p className="mb-2 mt-4 text-sm text-slate-500 dark:text-slate-400">{t("Kuniga nechta so'z yodlaysiz?")}</p>
          <GoalPicker value={activity.goal} onChange={changeGoal} />
          <h3 className="mb-1 mt-5 text-sm font-semibold text-slate-600 dark:text-slate-300">{t("So'nggi 7 kun")}</h3>
          <WeekChart days={activity.days} goal={activity.goal} />
        </Card>

        {/* Test natijalari grafigi */}
        <Card className="lg:col-span-3">
          <h2 className="font-bold">{t("Test natijalari tarixi")}</h2>
          {results.length > 0 ? (
            <>
              <p className="mb-3 text-sm text-slate-500 dark:text-slate-400">{t("Har bir urinishdagi to'g'ri javoblar foizi")}</p>
              <ScoreChart results={results} />
            </>
          ) : (
            <EmptyState text={t("Hali test topshirmadingiz. Birinchi testni topshirib, natijalaringizni shu yerda ko'ring.")} to="/practice" cta={t("Testlarga o'tish")} />
          )}
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Darajalar bo'yicha so'zlar */}
        <Card>
          <h2 className="mb-4 font-bold">{t("Darajalar bo'yicha so'zlar")}</h2>
          <div className="space-y-3">
            {LEVELS.map((level) => {
              const s = vocab.byLevel[level]
              return (
                <div key={level} className="flex items-center gap-3 text-sm">
                  <span className="w-8 font-bold">{level}</span>
                  <ProgressBar value={s.learned} max={s.total} />
                  <span className="w-12 shrink-0 text-right tabular-nums text-slate-500 dark:text-slate-400">
                    {s.learned}/{s.total}
                  </span>
                </div>
              )
            })}
          </div>
          <Button to="/words" variant="secondary" size="sm" className="mt-5">
            {t("So'z yodlashga o'tish")}
          </Button>
        </Card>

        {/* Oxirgi testlar */}
        <Card>
          <h2 className="mb-3 font-bold">{t("Oxirgi testlar")}</h2>
          {results.length > 0 ? (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {results
                .slice(-5)
                .reverse()
                .map((r) => (
                  <li key={r.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                    <div className="min-w-0">
                      <p className="truncate font-medium">{t(r.title)}</p>
                      <p className="text-xs text-slate-400">
                        {t(TEST_TYPES[r.type]?.label)} · {shortDate(r.date)}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 font-bold tabular-nums ${
                        r.percent >= 80 ? 'text-emerald-600' : r.percent >= 50 ? 'text-amber-600' : 'text-rose-600'
                      }`}
                    >
                      {r.correct}/{r.total}
                    </span>
                  </li>
                ))}
            </ul>
          ) : (
            <EmptyState text={t("Natijalar shu yerda paydo bo'ladi.")} />
          )}
        </Card>
      </div>
    </div>
  )
}

function EmptyState({ text, to, cta }) {
  return (
    <div className="grid place-items-center py-10 text-center">
      <p className="max-w-xs text-sm text-slate-500 dark:text-slate-400">{text}</p>
      {to && (
        <Button to={to} size="sm" className="mt-4">
          {cta}
        </Button>
      )}
    </div>
  )
}
