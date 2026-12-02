import { useMemo, useRef, useState } from 'react'
import PageHeader from '../../components/ui/PageHeader'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Icon from '../../components/ui/Icon'
import ProgressBar from '../../components/ui/ProgressBar'
import BackLink from '../../components/ui/BackLink'
import FinishCard from '../../components/ui/FinishCard'
import LevelBar from '../../components/flashcards/LevelBar'
import SpeakButton from '../../components/flashcards/SpeakButton'
import { wordsByLevel } from '../../data/words'
import { shuffle } from '../../utils/srs'
import { blankExample, normalize } from '../../utils/wordQuiz'
import { useLevel } from '../../hooks/useLevel'
import { saveReview } from '../../services/vocabService'
import { reward, XP } from '../../services/rewardService'
import { useT } from '../../hooks/useT'
import { wordMeaning } from '../../utils/wordText'

const COUNT = 10

// Yozish rejimi: tarjimaga qarab inglizcha so'zni klaviaturada yozish
export default function WordSpell() {
  const { t, lang } = useT()
  const [level, setLevel] = useLevel()
  const [round, setRound] = useState(0) // o'zgarsa — yangi so'zlar to'plami
  const words = useMemo(() => shuffle(wordsByLevel[level]).slice(0, COUNT), [level, round]) // eslint-disable-line react-hooks/exhaustive-deps
  const [index, setIndex] = useState(0)
  const [value, setValue] = useState('')
  const [hint, setHint] = useState(0) // nechta harf ochilgan
  const [result, setResult] = useState(null) // null | "ok" | "wrong"
  const [correct, setCorrect] = useState(0)
  const [done, setDone] = useState(false)
  const inputRef = useRef(null)

  const w = words[index]
  const example = blankExample(w)

  const restart = () => {
    setRound((r) => r + 1)
    setIndex(0)
    setValue('')
    setHint(0)
    setResult(null)
    setCorrect(0)
    setDone(false)
  }

  const check = async (e) => {
    e.preventDefault()
    if (result) return next()
    if (!value.trim()) return
    const ok = normalize(value) === normalize(w.word)
    setResult(ok ? 'ok' : 'wrong')
    // Yordamchi harf olingan bo'lsa ham to'g'ri hisoblanadi, lekin SRS da "bilaman" emas
    if (ok) setCorrect((c) => c + 1)
    await saveReview(w.id, ok && hint === 0)
  }

  const next = async () => {
    if (index + 1 < words.length) {
      setIndex(index + 1)
      setValue('')
      setHint(0)
      setResult(null)
      inputRef.current?.focus()
    } else {
      setDone(true)
      await reward(correct * 2 + 5, { label: t("Yozish mashqi yakunlandi") })
    }
  }

  return (
    <div className="mx-auto max-w-xl">
      <BackLink to="/words">{t("So'zlar")}</BackLink>
      <PageHeader title={t("Yozish")} subtitle={t("Inglizcha so'zni yozing")}>
        <LevelBar
          value={level}
          onChange={(l) => {
            setLevel(l)
            restart()
          }}
        />
      </PageHeader>

      {done ? (
        <FinishCard correct={correct} total={words.length} xp={correct * 2 + 5} onRetry={restart} />
      ) : (
        <form onSubmit={check} className="space-y-4">
          <div className="flex items-center gap-3 text-sm text-slate-500">
            <ProgressBar value={index} max={words.length} />
            <span className="shrink-0 tabular-nums">
              {index + 1}/{words.length}
            </span>
          </div>

          <Card className="text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{t("Tarjima")}</p>
            <p className="mt-1 text-3xl font-extrabold">{wordMeaning(w, lang)}</p>
            {example && (
              <p className="mt-4 rounded-xl bg-slate-50 px-4 py-3 text-sm italic text-slate-600 dark:bg-slate-800 dark:text-slate-300" lang="en">
                {example}
              </p>
            )}
            {hint > 0 && (
              <p className="mt-3 font-mono text-lg tracking-widest text-brand-600" aria-label={t("Yordam")}>
                {w.word.slice(0, hint)}
                {'_'.repeat(Math.max(0, w.word.length - hint))}
              </p>
            )}
          </Card>

          <input
            ref={inputRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            disabled={Boolean(result)}
            autoFocus
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            lang="en"
            aria-label={t("Inglizcha so'z")}
            placeholder={t("Javobni shu yerga yozing...")}
            className={`w-full rounded-2xl border-0 bg-white px-5 py-4 text-center text-xl font-semibold shadow-sm outline-none ring-2 transition dark:bg-slate-900 ${
              result === 'ok' ? 'ring-emerald-500' : result === 'wrong' ? 'ring-rose-500' : 'ring-slate-200 focus:ring-brand-500 dark:ring-slate-800'
            }`}
          />

          {result && (
            <div
              className={`flex items-center justify-between gap-2 rounded-2xl px-4 py-3 text-sm ${
                result === 'ok' ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-200' : 'bg-rose-50 text-rose-800 dark:bg-rose-500/10 dark:text-rose-200'
              }`}
            >
              <span>
                {(result === 'ok' ? t("To'g'ri!") : t("To'g'ri javob:")) + ' '}
                <b lang="en">{w.word}</b> <span className="font-mono text-xs">{w.ipa}</span>
              </span>
              <SpeakButton text={w.word} className="!p-1.5" />
            </div>
          )}

          <div className="flex gap-2">
            {!result && (
              <Button variant="secondary" onClick={() => setHint((h) => Math.min(h + 1, w.word.length - 1))}>
                {t("💡 Yordam")}
              </Button>
            )}
            <Button type="submit" className="flex-1">
              {result ? (index + 1 < words.length ? t("Keyingi") : t("Natija")) : t("Tekshirish")}
              <Icon name={result ? 'arrowRight' : 'check'} className="h-4 w-4" />
            </Button>
          </div>
        </form>
      )}
    </div>
  )
}
