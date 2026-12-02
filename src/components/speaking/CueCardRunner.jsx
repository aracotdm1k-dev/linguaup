import { useState } from 'react'
import Card from '../ui/Card'
import Button from '../ui/Button'
import Timer from '../quiz/Timer'
import SpeakButton from '../flashcards/SpeakButton'
import RecorderPanel from './RecorderPanel'
import { useTimer } from '../../hooks/useTimer'
import { useT } from '../../hooks/useT'

// Part 2: 1 daqiqa tayyorgarlik (qaydlar bilan) → 2 daqiqa gapirish
export default function CueCardRunner({ card, onDone }) {
  const { t } = useT()
  const [phase, setPhase] = useState('ready') // ready | prep | talk
  const [notes, setNotes] = useState('')
  const prep = useTimer(60, { running: phase === 'prep', onExpire: () => setPhase('talk') })
  const talk = useTimer(120, { running: phase === 'talk', onExpire: () => onDone() })

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex items-start justify-between gap-2">
          <p className="text-lg font-bold leading-snug" lang="en">
            {card.title}
          </p>
          <SpeakButton text={t("{title} You should say: {p2}.", { title: card.title, p2: card.points.join(', ') })} label={t("Kartani eshitish")} className="shrink-0" />
        </div>
        <p className="mt-3 text-sm font-semibold text-slate-500" lang="en">
          You should say:
        </p>
        <ul className="mt-1 list-inside list-disc space-y-0.5 text-slate-700 dark:text-slate-300" lang="en">
          {card.points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </Card>

      {phase === 'ready' && (
        <Button size="lg" className="w-full" onClick={() => setPhase('prep')}>
          {t("1 daqiqalik tayyorgarlikni boshlash")}
        </Button>
      )}

      {phase === 'prep' && (
        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="font-semibold">{t("Tayyorgarlik — qisqa qaydlar yozing")}</p>
            <Timer seconds={prep} />
          </div>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={4}
            lang="en"
            placeholder={t("Kalit so'zlar: who, when, why...")}
            aria-label={t("Qaydlar")}
            className="w-full resize-none rounded-xl border-0 bg-slate-100 p-3 outline-none focus:ring-2 focus:ring-brand-500 dark:bg-slate-800"
          />
          <Button variant="secondary" className="w-full" onClick={() => setPhase('talk')}>
            {t("Tayyorman — gapirishni boshlash")}
          </Button>
        </Card>
      )}

      {phase === 'talk' && (
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="font-semibold">{t("Gapiring! 1–2 daqiqa")}</p>
            <Timer seconds={talk} />
          </div>
          {notes && <p className="whitespace-pre-wrap rounded-xl bg-slate-50 p-3 text-sm text-slate-600 dark:bg-slate-800 dark:text-slate-300">{notes}</p>}
          <RecorderPanel maxSeconds={120} />
          <Button variant="success" className="w-full" onClick={onDone}>
            {t("Tugatdim")}
          </Button>
        </Card>
      )}
    </div>
  )
}
