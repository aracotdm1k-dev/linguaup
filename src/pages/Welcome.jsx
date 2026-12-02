import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import { getProfile, saveProfile } from '../services/profileService'
import { getActivitySummary, setDailyGoal } from '../services/activityService'
import { BANDS, GOALS } from '../data/options'
import { useT } from '../hooks/useT'

// Bir marta to'ldiriladigan tanishuv formasi (onboarding)
export default function Welcome() {
  const { t } = useT()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', targetBand: '6.5', examDate: '', goal: 10 })

  useEffect(() => {
    Promise.all([getProfile(), getActivitySummary()]).then(([p, a]) =>
      setForm({ name: p.name, targetBand: p.targetBand, examDate: p.examDate, goal: a.goal }),
    )
  }, [])

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const submit = async (next) => {
    await saveProfile({ name: form.name.trim(), targetBand: form.targetBand, examDate: form.examDate, onboarded: true })
    await setDailyGoal(form.goal)
    navigate(next)
  }

  const chip = (active) =>
    `rounded-xl px-3 py-2 text-sm font-semibold transition ${
      active ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
    }`

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="text-3xl font-extrabold">{t("Xush kelibsiz! 👋")}</h1>
      <p className="mt-1 text-slate-500 dark:text-slate-400">{t("Bir daqiqada platformani o'zingizga moslang.")}</p>

      <Card className="mt-6 space-y-6">
        <label className="block">
          <span className="text-sm font-semibold">{t("Ismingiz")}</span>
          <input
            value={form.name}
            onChange={set('name')}
            placeholder={t("Masalan: Shodiyor")}
            maxLength={30}
            className="mt-1.5 w-full rounded-xl border-0 bg-slate-100 px-4 py-3 outline-none ring-brand-500 focus:ring-2 dark:bg-slate-800"
          />
        </label>

        <fieldset>
          <legend className="text-sm font-semibold">{t("Maqsadingiz — IELTS bali")}</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {BANDS.map((b) => (
              <button key={b} type="button" className={chip(form.targetBand === b)} onClick={() => setForm((f) => ({ ...f, targetBand: b }))}>
                {b}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-sm font-semibold">{t("Kuniga nechta so'z yodlaysiz?")}</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {GOALS.map((g) => (
              <button key={g} type="button" className={chip(form.goal === g)} onClick={() => setForm((f) => ({ ...f, goal: g }))}>
                {g} {t("ta")}
              </button>
            ))}
          </div>
        </fieldset>

        <label className="block">
          <span className="text-sm font-semibold">{t("Imtihon sanasi (ixtiyoriy)")}</span>
          <input
            type="date"
            value={form.examDate}
            onChange={set('examDate')}
            className="mt-1.5 w-full rounded-xl border-0 bg-slate-100 px-4 py-3 outline-none ring-brand-500 focus:ring-2 dark:bg-slate-800 dark:[color-scheme:dark]"
          />
        </label>

        <div className="space-y-2 pt-2">
          <Button size="lg" className="w-full" onClick={() => submit('/placement')}>
            {t("Davom etish va darajamni aniqlash")}
          </Button>
          <Button size="lg" variant="ghost" className="w-full" onClick={() => submit('/')}>
            {t("Keyinroq, hozir bosh sahifaga")}
          </Button>
        </div>
      </Card>
    </div>
  )
}
