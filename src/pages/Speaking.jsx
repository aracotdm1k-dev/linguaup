import { useState } from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Icon from '../components/ui/Icon'
import QuestionSet from '../components/speaking/QuestionSet'
import CueCardRunner from '../components/speaking/CueCardRunner'
import { part1Topics, cueCards, speakingPhrases } from '../data/speakingQuestions'
import { logActivity } from '../services/activityService'
import { reward, XP } from '../services/rewardService'
import { useT } from '../hooks/useT'
import { tx } from '../i18n/core'

const PARTS = [
  [1, 'Part 1', tx("Shaxsiy savollar")],
  [2, 'Part 2', 'Cue card'],
  [3, 'Part 3', tx("Muhokama")],
]

export default function Speaking() {
  const { t } = useT()
  const [part, setPart] = useState(1)
  const [topic, setTopic] = useState(0)
  const [cardIndex, setCardIndex] = useState(0)
  const [run, setRun] = useState(0) // o'zgarsa — mashq qaytadan boshlanadi
  const [done, setDone] = useState(false)

  const complete = async () => {
    setDone(true)
    await logActivity('speaking')
    await reward(XP.SPEAKING_DONE, { label: t("Speaking mashqi") })
  }

  const restart = (patch = {}) => {
    if (patch.part) setPart(patch.part)
    if (patch.topic != null) setTopic(patch.topic)
    if (patch.card != null) setCardIndex(patch.card)
    setDone(false)
    setRun((r) => r + 1)
  }

  const card = cueCards[cardIndex]

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title={t("Speaking")} subtitle={t("Savolni eshiting, javobingizni yozib oling va o'zingiz tinglang")} />

      {/* AI suhbatdoshga yo'llanma */}
      <Link to="/speaking/ai" className="group mb-5 block">
        <div className="flex items-center gap-4 rounded-2xl bg-gradient-to-r from-rose-500 to-pink-600 p-4 text-white shadow-md transition group-hover:-translate-y-0.5">
          <span className="text-3xl">🤖</span>
          <span className="flex-1">
            <span className="block font-bold">{t("AI bilan jonli suhbat")}</span>
            <span className="block text-sm text-rose-100">{t("Gapiring — AI javob beradi, xatolarni tuzatadi va IELTS bahosini aytadi")}</span>
          </span>
          <Icon name="arrowRight" className="h-5 w-5" />
        </div>
      </Link>

      {/* Qism tanlash */}
      <div className="mb-4 grid grid-cols-3 gap-2" role="tablist">
        {PARTS.map(([n, label, sub]) => (
          <button
            key={n}
            type="button"
            role="tab"
            aria-selected={part === n}
            onClick={() => restart({ part: n })}
            className={`rounded-xl px-2 py-2.5 text-center transition ${
              part === n ? 'bg-rose-600 text-white shadow-md shadow-rose-600/20' : 'bg-white ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800'
            }`}
          >
            <span className="block font-bold">{t(label)}</span>
            <span className={`block text-[11px] ${part === n ? 'text-rose-100' : 'text-slate-400'}`}>{t(sub)}</span>
          </button>
        ))}
      </div>

      {/* Mavzu / karta tanlash */}
      {part === 1 && (
        <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1">
          {part1Topics.map((t, i) => (
            <button
              key={t.topic}
              type="button"
              onClick={() => restart({ topic: i })}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium ${
                topic === i ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'bg-white ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800'
              }`}
              lang="en"
            >
              {t.topic}
            </button>
          ))}
        </div>
      )}
      {part !== 1 && (
        <div className="mb-4 flex items-center justify-between text-sm">
          <span className="text-slate-500 dark:text-slate-400">
            {t("Karta")} {cardIndex + 1}/{cueCards.length}
          </span>
          <Button size="sm" variant="secondary" onClick={() => restart({ card: (cardIndex + 1) % cueCards.length })}>
            <Icon name="refresh" className="h-4 w-4" /> {t("Boshqa karta")}
          </Button>
        </div>
      )}

      {done ? (
        <Card className="py-8 text-center">
          <p className="text-5xl">🎤</p>
          <h2 className="mt-2 text-xl font-bold">{t("Barakalla!")}</h2>
          <p className="mt-1 font-semibold text-amber-500">+{XP.SPEAKING_DONE} XP</p>
          <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500 dark:text-slate-400">
            {t("Yozuvlaringizni qayta eshiting: ravonlik, talaffuz va to'xtab qolgan joylarga e'tibor bering.")}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {part === 2 && <Button onClick={() => restart({ part: 3 })}>{t("Part 3 savollariga o'tish")}</Button>}
            <Button variant="secondary" onClick={() => restart()}>
              {t("Qayta mashq qilish")}
            </Button>
          </div>
        </Card>
      ) : part === 1 ? (
        <QuestionSet key={`p1-${topic}-${run}`} questions={part1Topics[topic].questions} maxSeconds={40} hint={t("20–30 soniya javob bering: javob + sabab + misol")} onComplete={complete} />
      ) : part === 2 ? (
        <CueCardRunner key={`p2-${cardIndex}-${run}`} card={card} onDone={complete} />
      ) : (
        <QuestionSet key={`p3-${cardIndex}-${run}`} questions={card.part3} maxSeconds={75} hint={t("Batafsilroq javob bering: fikr, sabab, misol, qarama-qarshi tomon")} onComplete={complete} />
      )}

      <Card className="mt-6">
        <h2 className="mb-2 font-bold">{t("Javobni boshlash uchun iboralar")}</h2>
        <div className="flex flex-wrap gap-1.5">
          {speakingPhrases.map((p) => (
            <span key={p} lang="en" className="rounded-lg bg-slate-100 px-2.5 py-1 text-sm dark:bg-slate-800">
              {p}
            </span>
          ))}
        </div>
        <p className="mt-3 text-xs text-slate-400">{t("🔒 Yozuvlar faqat shu brauzerda — hech qayerga yuborilmaydi.")}</p>
      </Card>
    </div>
  )
}
