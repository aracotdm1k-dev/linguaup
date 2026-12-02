import { useEffect, useRef, useState } from 'react'
import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import LevelBadge from '../components/layout/LevelBadge'
import LanguageSwitcher from '../components/layout/LanguageSwitcher'
import AccountCard from '../components/profile/AccountCard'
import InstallCard from '../components/profile/InstallCard'
import ShareCard from '../components/profile/ShareCard'
import BadgeGrid from '../components/dashboard/BadgeGrid'
import GoalPicker from '../components/dashboard/GoalPicker'
import { BANDS } from '../data/options'
import { getProfile, saveProfile } from '../services/profileService'
import { setDailyGoal } from '../services/activityService'
import { getUnlockedBadges, toast } from '../services/rewardService'
import { exportAll, importAll } from '../services/storage'
import { wipeEverywhere } from '../services/syncService'
import { useProgress } from '../hooks/useProgress'
import { useT } from '../hooks/useT'
import { dateKey } from '../utils/date'
import { tr } from '../i18n/core'

export default function Profile() {
  const { t } = useT()
  const progress = useProgress()
  const [profile, setProfile] = useState(null)
  const [badges, setBadges] = useState([])
  const [confirmReset, setConfirmReset] = useState(false)
  const fileRef = useRef(null)

  useEffect(() => {
    getProfile().then(setProfile)
    getUnlockedBadges().then(setBadges)
  }, [])

  // Har bir o'zgarish darhol saqlanadi
  const update = async (patch) => setProfile(await saveProfile(patch))

  // Ma'lumotni JSON fayl sifatida yuklab olish
  const download = () => {
    const blob = new Blob([JSON.stringify(exportAll(), null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `linguaup-backup-${dateKey()}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const restore = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      importAll(JSON.parse(await file.text()))
      window.location.reload()
    } catch {
      toast({ kind: 'info', title: tr("Fayl o'qilmadi"), text: tr("Bu LinguaUp zaxira fayli emasga o'xshaydi.") })
    }
  }

  const reset = async () => {
    await wipeEverywhere() // kirgan bo'lsa, serverdagi nusxa ham tozalanadi
    window.location.assign('/')
  }

  if (!profile) return null

  const input =
    'mt-1.5 w-full rounded-xl border-0 bg-slate-100 px-4 py-2.5 outline-none ring-brand-500 focus:ring-2 dark:bg-slate-800 dark:[color-scheme:dark]'

  return (
    <div className="space-y-5">
      <PageHeader title={t('Profil')} subtitle={t("Ma'lumotlaringiz, nishonlar va sozlamalar")} />

      <Card className="flex items-center gap-4">
        <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-indigo-600 text-2xl font-extrabold text-white">
          {(profile.name || '?').slice(0, 1).toUpperCase()}
        </div>
        <div className="flex-1">
          <p className="text-lg font-bold">{profile.name || t('Ism kiritilmagan')}</p>
          <LevelBadge level={progress?.level} />
        </div>
      </Card>

      <AccountCard />
      <InstallCard />
      <ShareCard />

      <Card>
        <h2 className="mb-3 font-bold">
          {t('Nishonlar')} ({badges.length})
        </h2>
        <BadgeGrid unlocked={badges} />
      </Card>

      <Card className="space-y-5">
        <h2 className="font-bold">{t('Sozlamalar')}</h2>
        <div>
          <p className="mb-2 text-sm font-semibold">{t('Til')}</p>
          <LanguageSwitcher />
        </div>
        <label className="block">
          <span className="text-sm font-semibold">{t('Ism')}</span>
          <input className={input} value={profile.name} maxLength={30} onChange={(e) => update({ name: e.target.value })} />
        </label>
        <label className="block">
          <span className="text-sm font-semibold">{t('Maqsadli IELTS bali')}</span>
          <select className={input} value={profile.targetBand} onChange={(e) => update({ targetBand: e.target.value })}>
            {BANDS.map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="text-sm font-semibold">{t('Imtihon sanasi')}</span>
          <input type="date" className={input} value={profile.examDate} onChange={(e) => update({ examDate: e.target.value })} />
        </label>
        <div>
          <p className="mb-2 text-sm font-semibold">{t("Kunlik maqsad (so'z)")}</p>
          {progress && (
            <GoalPicker
              value={progress.goal}
              onChange={async (g) => {
                await setDailyGoal(g)
                window.dispatchEvent(new Event('linguaup:progress'))
              }}
            />
          )}
        </div>
      </Card>

      <Card className="space-y-3">
        <h2 className="font-bold">{t("Ma'lumotlar")}</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {t("Zaxira nusxa — natijalaringizni fayl sifatida saqlash. Akkaunt bo'lsa ham foydali.")}
        </p>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={download}>
            {t('Zaxira nusxani yuklab olish')}
          </Button>
          <Button variant="secondary" onClick={() => fileRef.current?.click()}>
            {t('Zaxiradan tiklash')}
          </Button>
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={restore} />
        </div>

        {confirmReset ? (
          <div className="rounded-xl bg-rose-50 p-4 text-sm text-rose-800 dark:bg-rose-500/10 dark:text-rose-200">
            <p className="font-semibold">{t("Barcha natijalar, XP va so'zlar o'chiriladi (akkaunt bo'lsa, serverdan ham). Ishonchingiz komilmi?")}</p>
            <div className="mt-3 flex gap-2">
              <Button size="sm" variant="danger" onClick={reset}>
                {t("Ha, o'chirish")}
              </Button>
              <Button size="sm" variant="secondary" onClick={() => setConfirmReset(false)}>
                {t('Bekor qilish')}
              </Button>
            </div>
          </div>
        ) : (
          <Button variant="ghost" className="!text-rose-600" onClick={() => setConfirmReset(true)}>
            {t("Hamma natijalarni o'chirish")}
          </Button>
        )}
      </Card>
    </div>
  )
}
