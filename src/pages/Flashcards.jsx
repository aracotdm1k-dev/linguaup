import { useCallback, useEffect, useState } from 'react'
import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Icon from '../components/ui/Icon'
import ProgressBar from '../components/ui/ProgressBar'
import Flashcard from '../components/flashcards/Flashcard'
import LevelPicker from '../components/flashcards/LevelPicker'
import DailyGoal from '../components/dashboard/DailyGoal'
import { wordsByLevel, LEVEL_INFO } from '../data/words'
import { buildQueue, requeue, shuffle } from '../utils/srs'
import * as vocab from '../services/vocabService'
import { getActivitySummary } from '../services/activityService'
import { reward, XP } from '../services/rewardService'
import SaveWordButton from '../components/flashcards/SaveWordButton'
import { useT } from '../hooks/useT'

const SESSION_SIZE = 15

export default function Flashcards() {
  const { t } = useT()
  const [level, setLevel] = useState(vocab.getLastLevel)
  const [queue, setQueue] = useState([]) // hozirgi sessiyadagi kartalar navbati
  const [sessionSize, setSessionSize] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [stats, setStats] = useState(null)
  const [activity, setActivity] = useState(null)
  const [loading, setLoading] = useState(true)

  // Statistika va kunlik maqsadni yangilash
  const refreshStats = useCallback(async () => {
    const [s, a] = await Promise.all([vocab.getVocabStats(), getActivitySummary()])
    setStats(s.byLevel)
    setActivity(a)
  }, [])

  // Daraja o'zgarganda yangi sessiya tuzamiz
  useEffect(() => {
    let cancelled = false
    vocab.setLastLevel(level)
    setLoading(true)
    vocab.getWordProgress().then((progress) => {
      if (cancelled) return
      const q = buildQueue(wordsByLevel[level], progress, { limit: SESSION_SIZE })
      setQueue(q)
      setSessionSize(q.length)
      setFlipped(false)
      setLoading(false)
    })
    refreshStats()
    return () => {
      cancelled = true
    }
  }, [level, refreshStats])

  const current = queue[0]
  const done = sessionSize - queue.length

  // "Bilaman" / "Bilmayman" bosilganda
  const answer = useCallback(
    async (known) => {
      if (!current) return
      setFlipped(false)
      // Bilsa — navbatdan chiqadi; bilmasa — 3 ta kartadan keyin qaytadi
      setQueue((q) => (known ? q.slice(1) : requeue(q, current)))
      await vocab.saveReview(current.id, known)
      if (known) await reward(XP.WORD_KNOWN)
      refreshStats()
    },
    [current, refreshStats],
  )

  // Barcha so'zlarni qaytadan takrorlash (vaqti kelmagan bo'lsa ham)
  const reviewAll = () => {
    const q = shuffle(wordsByLevel[level]).slice(0, SESSION_SIZE)
    setQueue(q)
    setSessionSize(q.length)
    setFlipped(false)
  }

  // Klaviatura: ← bilmayman, → bilaman, Bo'sh joy — aylantirish
  useEffect(() => {
    const onKey = (e) => {
      if (!current || e.target.closest('input, textarea')) return
      if (e.key === 'ArrowRight') answer(true)
      if (e.key === 'ArrowLeft') answer(false)
      // Tugma yoki kartaning o'zida fokus bo'lsa, Bo'sh joyni o'sha element o'zi bajaradi
      if (e.key === ' ' && !e.target.closest('button, [role=button]')) {
        e.preventDefault()
        setFlipped((f) => !f)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [current, answer])

  return (
    <div className="mx-auto max-w-xl">
      <Button to="/words" variant="ghost" size="sm" className="-ml-3 mb-2">
        <Icon name="arrowLeft" className="h-4 w-4" /> {t("So'zlar")}
      </Button>
      <PageHeader title={t("Kartalar")} subtitle={t("{level} — {name} daraja", { level, name: t(LEVEL_INFO[level].name) })} />

      <div className="space-y-4">
        <LevelPicker value={level} onChange={setLevel} stats={stats} />

        {activity && (
          <Card className="!p-4">
            <DailyGoal done={activity.today.words} goal={activity.goal} compact />
          </Card>
        )}

        {loading ? (
          <div className="h-72 animate-pulse rounded-3xl bg-slate-200 dark:bg-slate-800" />
        ) : current ? (
          <>
            <div className="flex items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
              <ProgressBar value={done} max={sessionSize} />
              <span className="shrink-0 tabular-nums">
                {done}/{sessionSize}
              </span>
            </div>

            {/* key — karta almashganda yangidan chiziladi, aylanish animatsiyasi
                orqa tomondagi tarjimani oldindan ko'rsatib qo'ymaydi */}
            <div className="relative">
              <Flashcard
                key={current.id}
                word={current}
                flipped={flipped}
                onFlip={() => setFlipped((f) => !f)}
              />
              {/* Saqlash tugmasi karta ustida, aylanishga bog'liq emas */}
              <SaveWordButton wordId={current.id} className="absolute right-3 top-3 z-10" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Button variant="secondary" size="lg" onClick={() => answer(false)}>
                <Icon name="x" className="h-5 w-5 text-rose-500" />
                {t("Bilmayman")}
              </Button>
              <Button variant="success" size="lg" onClick={() => answer(true)}>
                <Icon name="check" className="h-5 w-5" />
                {t("Bilaman")}
              </Button>
            </div>
            <p className="hidden text-center text-xs text-slate-400 sm:block">
              {t("Klaviatura:")} <kbd>←</kbd> {t("bilmayman ·")} <kbd>{t("Bo'sh joy")}</kbd> {t("aylantirish ·")} <kbd>→</kbd> {t("bilaman")}
            </p>
          </>
        ) : (
          <Card className="py-10 text-center">
            <p className="text-5xl">🎉</p>
            <h2 className="mt-3 text-xl font-bold">
              {sessionSize > 0 ? t("Sessiya tugadi!") : t("Hozircha takrorlash uchun so'z yo'q")}
            </h2>
            <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500 dark:text-slate-400">
              {sessionSize > 0
                ? t("{sessionSize} ta so'zni ko'rib chiqdingiz. Bilmagan so'zlaringiz tezroq, bilganlaringiz esa bir necha kundan keyin qaytadi.", { sessionSize })
                : t("Bu darajadagi barcha so'zlar rejalashtirilgan vaqtda qaytadi. Xohlasangiz, hozir ham takrorlashingiz mumkin.")}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button onClick={reviewAll}>
                <Icon name="refresh" className="h-4 w-4" />
                {t("Yana takrorlash")}
              </Button>
              <Button to="/dashboard" variant="secondary">
                {t("Natijalarni ko'rish")}
              </Button>
            </div>
          </Card>
        )}
      </div>
    </div>
  )
}
