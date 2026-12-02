import { useState } from 'react'
import Card from '../ui/Card'
import Button from '../ui/Button'
import Icon from '../ui/Icon'
import ProgressBar from '../ui/ProgressBar'
import SpeakButton from '../flashcards/SpeakButton'
import RecorderPanel from './RecorderPanel'
import { useT } from '../../hooks/useT'

// Part 1 va Part 3 uchun: savollar ketma-ket, har biriga yozib olingan javob
export default function QuestionSet({ questions, maxSeconds = 40, onComplete, hint }) {
  const { t } = useT()
  const [index, setIndex] = useState(0)
  const [answered, setAnswered] = useState(0)
  const q = questions[index]
  const last = index === questions.length - 1

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 text-sm text-slate-500">
        <ProgressBar value={index + 1} max={questions.length} />
        <span className="shrink-0 tabular-nums">
          {index + 1}/{questions.length}
        </span>
      </div>

      <Card className="text-center">
        <div className="flex items-start justify-center gap-1">
          <p className="text-xl font-semibold leading-snug" lang="en">
            {q}
          </p>
          <SpeakButton text={q} label={t("Savolni eshitish")} className="-mt-1 shrink-0" />
        </div>
        {hint && <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{hint}</p>}
        <div className="mt-6">
          {/* key — har savolda yangi yozuvchi (oldingi javob aralashmasligi uchun) */}
          <RecorderPanel key={index} maxSeconds={maxSeconds} onRecorded={() => setAnswered((n) => n + 1)} />
        </div>
      </Card>

      <div className="flex justify-between gap-2">
        <Button variant="secondary" onClick={() => setIndex(index - 1)} disabled={index === 0}>
          <Icon name="arrowLeft" className="h-4 w-4" /> {t("Oldingi")}
        </Button>
        {last ? (
          <Button variant="success" onClick={() => onComplete(answered)}>
            {t("Yakunlash")} <Icon name="check" className="h-4 w-4" />
          </Button>
        ) : (
          <Button onClick={() => setIndex(index + 1)}>
            {t("Keyingi")} <Icon name="arrowRight" className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  )
}
