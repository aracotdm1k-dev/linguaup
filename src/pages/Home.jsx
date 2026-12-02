import { useEffect, useState } from 'react'
import Landing from './Landing'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Icon from '../components/ui/Icon'
import ScoreRing from '../components/quiz/ScoreRing'
import LevelBadge from '../components/layout/LevelBadge'
import WordOfDay from '../components/home/WordOfDay'
import TodayPlan from '../components/home/TodayPlan'
import ShareCard from '../components/profile/ShareCard'
import { getProfile } from '../services/profileService'
import { getDueCount } from '../services/vocabService'
import { getLatestPlacement } from '../services/testService'
import { useProgress } from '../hooks/useProgress'
import { greeting, daysUntil } from '../utils/greeting'
import { useT } from '../hooks/useT'

// Bosh sahifa: profil to'ldirilmagan bo'lsa — tanishtiruv,
// aks holda — shaxsiy "Bugun" paneli.
export default function Home() {
  const { t } = useT()
  const [profile, setProfile] = useState(null)
  const [extra, setExtra] = useState(null)
  const progress = useProgress()

  useEffect(() => {
    getProfile().then(setProfile)
    Promise.all([getDueCount(), getLatestPlacement()]).then(([due, placement]) => setExtra({ due, placement }))
  }, [])

  if (!profile) return null
  if (!profile.onboarded) return <Landing />
  if (!progress || !extra) return <div className="h-64 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />

  const { today, goal, streak } = progress
  const goalPercent = Math.min(100, Math.round((today.words / goal) * 100))
  const examIn = daysUntil(profile.examDate)

  return (
    <div className="space-y-5">
      {/* Salomlashish */}
      <section className="rounded-3xl bg-gradient-to-br from-brand-600 via-brand-600 to-indigo-700 p-6 text-white sm:p-8">
        <p className="text-brand-100">{greeting()},</p>
        <h1 className="text-3xl font-extrabold sm:text-4xl">{profile.name || t("Do'stim")}! 👋</h1>
        <div className="mt-5 flex flex-wrap gap-2 text-sm font-semibold">
          <span className="rounded-full bg-white/15 px-3 py-1.5">🔥 {streak} {t("kun streak")}</span>
          <span className="rounded-full bg-white/15 px-3 py-1.5">{t("⚡ Bugun +")}{today.xp} XP</span>
          {extra.placement && (
            <span className="rounded-full bg-white/15 px-3 py-1.5">
              🎯 {extra.placement.level} · IELTS ~{extra.placement.band}
            </span>
          )}
          <span className="rounded-full bg-white/15 px-3 py-1.5">{t("🏁 Maqsad:")} {profile.targetBand}</span>
        </div>
        {examIn != null && (
          <p className="mt-4 text-sm text-brand-100">
            {t("IELTS imtihonigacha")} <b className="text-2xl text-white">{examIn}</b> {t("kun qoldi")}
          </p>
        )}
      </section>

      <div className="grid gap-5 lg:grid-cols-5">
        <div className="min-w-0 space-y-5 lg:col-span-3">
          <TodayPlan today={today} goal={goal} dueCount={extra.due} />
          {!extra.placement && (
            <Card className="flex items-center gap-4">
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-500/10">
                <Icon name="target" />
              </div>
              <div className="flex-1">
                <p className="font-semibold">{t("Darajangizni aniqlang")}</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">{t("20 savol, 15 daqiqa — qayerdan boshlashni bilib oling.")}</p>
              </div>
              <Button to="/placement" size="sm">
                {t("Boshlash")}
              </Button>
            </Card>
          )}
        </div>

        <div className="min-w-0 space-y-5 lg:col-span-2">
          <Card className="flex items-center gap-5">
            <ScoreRing percent={goalPercent} size={96} label={`${today.words}/${goal}`} />
            <div className="flex-1">
              <p className="font-bold">{t("Kunlik maqsad")}</p>
              <p className="mb-3 text-sm text-slate-500 dark:text-slate-400">
                {today.words >= goal ? t("Bajarildi! Ajoyib 🎉") : t("Yana {p1} ta so'z", { p1: goal - today.words })}
              </p>
              <LevelBadge level={progress.level} compact />
            </div>
          </Card>
          <WordOfDay />
          <ShareCard />
        </div>
      </div>
    </div>
  )
}
