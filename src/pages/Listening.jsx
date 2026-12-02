import { useMemo, useState } from 'react'
import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Icon from '../components/ui/Icon'
import ProgressBar from '../components/ui/ProgressBar'
import FinishCard from '../components/ui/FinishCard'
import LevelBar from '../components/flashcards/LevelBar'
import { wordsByLevel } from '../data/words'
import { shuffle } from '../utils/srs'
import { compareSentence } from '../utils/dictation'
import { useLevel } from '../hooks/useLevel'
import { useSpeech } from '../hooks/useSpeech'
import { logActivity } from '../services/activityService'
import { reward, XP } from '../services/rewardService'
import { useT } from '../hooks/useT'
import { wordMeaning } from '../utils/wordText'

const ROUND = 5

// Listening diktant: gapni eshitib, aynan yozib chiqish
export default function Listening() {
  const { t, lang } = useT()
  const [level, setLevel] = useLevel()
  const [round, setRound] = useState(0)
  // Har bir so'zning misol gapi — tayyor original gaplar bazasi
  const sentences = useMemo(() => shuffle(wordsByLevel[level]).slice(0, ROUND), [level, round]) // eslint-disable-line react-hooks/exhaustive-deps
  const { speak, supported } = useSpeech()
  const [index, setIndex] = useState(0)
  const [text, setText] = useState('')
  const [plays, setPlays] = useState(0)
  const [result, setResult] = useState(null)
  const [score, setScore] = useState({ perfect: 0, accuracySum: 0 })
  const [done, setDone] = useState(false)

  const item = sentences[index]

  const play = (rate) => {
    speak(item.example, rate)
    setPlays((n) => n + 1)
  }

  const restart = () => {
    setRound((r) => r + 1)
    setIndex(0)
    setText('')
    setPlays(0)
    setResult(null)
    setScore({ perfect: 0, accuracySum: 0 })
    setDone(false)
  }

  const check = async () => {
    const r = compareSentence(item.example, text)
    setResult(r)
    setScore((s) => ({ perfect: s.perfect + (r.perfect ? 1 : 0), accuracySum: s.accuracySum + r.accuracy }))
    if (r.perfect) {
      await logActivity('listening')
      await reward(XP.LISTENING_CORRECT, { silent: true })
    }
  }

  const next = async () => {
    if (index + 1 < sentences.length) {
      setIndex(index + 1)
      setText('')
      setPlays(0)
      setResult(null)
    } else {
      setDone(true)
      await reward(5, { silent: true })
    }
  }

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader title={t("Listening")} subtitle={t("Gapni eshiting va aynan yozib chiqing")}>
        <LevelBar
          value={level}
          onChange={(l) => {
            setLevel(l)
            restart()
          }}
        />
      </PageHeader>

      {!supported ? (
        <Card className="text-center text-sm text-slate-500">
          {t("Brauzeringiz ovozli o'qishni (Web Speech API) qo'llab-quvvatlamaydi. Chrome, Edge yoki Safari'da oching.")}
        </Card>
      ) : done ? (
        <FinishCard
          correct={score.perfect}
          total={sentences.length}
          xp={score.perfect * XP.LISTENING_CORRECT + 5}
          onRetry={restart}
          backTo="/practice"
          extra={<p className="text-sm text-slate-500 dark:text-slate-400">{t("O'rtacha aniqlik:")} {Math.round(score.accuracySum / sentences.length)}%</p>}
        />
      ) : (
        <div className="space-y-4">
          <div className="flex items-center gap-3 text-sm text-slate-500">
            <ProgressBar value={index} max={sentences.length} />
            <span className="shrink-0 tabular-nums">
              {index + 1}/{sentences.length}
            </span>
          </div>

          <Card className="flex flex-col items-center gap-4 py-8">
            <button
              type="button"
              onClick={() => play(0.9)}
              className="grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-indigo-600 text-white shadow-lg shadow-brand-600/30 transition hover:scale-105"
              aria-label={t("Gapni eshitish")}
            >
              <Icon name="headphones" className="h-9 w-9" />
            </button>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="secondary" onClick={() => play(0.6)}>
                {t("🐢 Sekinroq")}
              </Button>
              <span className="text-xs text-slate-400">{plays} {t("marta eshitildi")}</span>
            </div>
          </Card>

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={Boolean(result)}
            rows={3}
            lang="en"
            spellCheck={false}
            autoCapitalize="sentences"
            aria-label={t("Eshitgan gapingiz")}
            placeholder={t("Eshitgan gapingizni yozing...")}
            className="w-full resize-none rounded-2xl border-0 bg-white px-4 py-3 text-lg shadow-sm outline-none ring-1 ring-slate-200 focus:ring-2 focus:ring-brand-500 dark:bg-slate-900 dark:ring-slate-800"
          />

          {result && (
            <Card className={result.perfect ? '!bg-emerald-50 dark:!bg-emerald-500/10' : ''}>
              <p className="mb-2 text-sm font-semibold">
                {result.perfect ? t("Mukammal! Hammasi to'g'ri ✓") : t("Aniqlik: {accuracy}%", { accuracy: result.accuracy })}
              </p>
              {/* To'g'ri so'zlar yashil, tushib qolgan yoki xato so'zlar qizil */}
              <p className="text-lg leading-relaxed" lang="en">
                {result.words.map((w, i) => (
                  <span
                    key={i}
                    className={`mr-1.5 inline-block rounded px-1 ${w.ok ? 'text-emerald-700 dark:text-emerald-300' : 'bg-rose-100 font-semibold text-rose-700 underline decoration-wavy dark:bg-rose-500/20 dark:text-rose-300'}`}
                  >
                    {w.text}
                  </span>
                ))}
              </p>
              <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
                <b lang="en">{item.word}</b> — {wordMeaning(item, lang)}
              </p>
            </Card>
          )}

          <div className="flex gap-2">
            {result ? (
              <Button className="flex-1" onClick={next}>
                {index + 1 < sentences.length ? t("Keyingi gap") : t("Natija")} <Icon name="arrowRight" className="h-4 w-4" />
              </Button>
            ) : (
              <Button className="flex-1" onClick={check} disabled={!text.trim()}>
                {t("Tekshirish")} <Icon name="check" className="h-4 w-4" />
              </Button>
            )}
          </div>
          <p className="text-center text-xs text-slate-400">{t("Tinish belgilari va katta-kichik harflar hisobga olinmaydi.")}</p>
        </div>
      )}
    </div>
  )
}
