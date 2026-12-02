import { useState } from 'react'
import Button from '../ui/Button'
import Card from '../ui/Card'
import Icon from '../ui/Icon'
import ProgressBar from '../ui/ProgressBar'
import QuestionCard from './QuestionCard'
import Passage from './Passage'
import Timer from './Timer'
import { useTimer } from '../../hooks/useTimer'
import { useT } from '../../hooks/useT'

// ─────────────────────────────────────────────────────────────
// Testni boshqaruvchi umumiy komponent.
// Mashq testlari ham, daraja testi ham shundan foydalanadi.
//   questions — savollar (utils/quiz.js → prepareQuestions)
//   duration  — soniyalarda (0 bo'lsa taymer yo'q)
//   passage   — reading matni (ixtiyoriy)
//   onFinish(answers, timeUsed) — test tugaganda chaqiriladi
// ─────────────────────────────────────────────────────────────
export default function QuizRunner({ questions, duration = 0, passage, onFinish }) {
  const { t } = useT()
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState(() => questions.map(() => null))
  const [confirming, setConfirming] = useState(false)

  // Vaqt tugasa — test avtomatik yakunlanadi
  const remaining = useTimer(duration, { onExpire: () => onFinish(answers, duration) })
  const finish = () => onFinish(answers, duration ? duration - remaining : null)

  const answeredCount = answers.filter((a) => a !== null).length
  const unanswered = questions.length - answeredCount
  const isLast = index === questions.length - 1

  const select = (optionIndex) => {
    setAnswers((prev) => prev.map((a, i) => (i === index ? optionIndex : a)))
    setConfirming(false)
  }

  const tryFinish = () => (unanswered > 0 ? setConfirming(true) : finish())

  return (
    <div className={passage ? 'grid gap-4 lg:grid-cols-2 lg:items-start' : 'mx-auto max-w-2xl'}>
      {/* Reading matni katta ekranda chapda qotib turadi */}
      {passage && <Passage passage={passage} className="lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto" />}

      <div className="space-y-4">
        {/* Yuqori panel: savol raqami, progress va taymer */}
        <div className="flex items-center gap-3">
          <span className="shrink-0 text-sm font-semibold text-slate-500 dark:text-slate-400">
            {index + 1} / {questions.length}
          </span>
          <ProgressBar value={answeredCount} max={questions.length} />
          {duration > 0 && <Timer seconds={remaining} />}
        </div>

        <QuestionCard question={questions[index]} selected={answers[index]} onSelect={select} />

        {/* Savollar bo'yicha tez o'tish */}
        <div className="flex flex-wrap gap-1.5" aria-label={t("Savollar ro'yxati")}>
          {questions.map((q, i) => (
            <button
              key={q.id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={answers[i] !== null ? t("{n}-savol (javob berilgan)", { n: i + 1 }) : t("{n}-savol", { n: i + 1 })}
              aria-current={i === index ? 'step' : undefined}
              className={`h-8 w-8 rounded-lg text-xs font-semibold transition ${
                i === index
                  ? 'bg-brand-600 text-white'
                  : answers[i] !== null
                    ? 'bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-300'
                    : 'bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400'
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>

        {confirming && (
          <Card className="!bg-amber-50 !ring-amber-200 dark:!bg-amber-500/10 dark:!ring-amber-500/30">
            <p className="text-sm font-medium text-amber-800 dark:text-amber-200">
              {unanswered} {t("ta savolga javob berilmagan. Baribir yakunlaysizmi?")}
            </p>
            <div className="mt-3 flex gap-2">
              <Button size="sm" onClick={finish}>
                {t("Ha, yakunlash")}
              </Button>
              <Button size="sm" variant="secondary" onClick={() => setConfirming(false)}>
                {t("Davom etish")}
              </Button>
            </div>
          </Card>
        )}

        <div className="flex justify-between gap-3">
          <Button variant="secondary" onClick={() => setIndex((i) => i - 1)} disabled={index === 0}>
            <Icon name="arrowLeft" className="h-4 w-4" />
            {t("Oldingi")}
          </Button>
          {isLast ? (
            <Button variant="success" onClick={tryFinish}>
              {t("Yakunlash")}
              <Icon name="check" className="h-4 w-4" />
            </Button>
          ) : (
            <Button onClick={() => setIndex((i) => i + 1)}>
              {t("Keyingi")}
              <Icon name="arrowRight" className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
