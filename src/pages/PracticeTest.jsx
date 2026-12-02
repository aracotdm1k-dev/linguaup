import { useState } from 'react'
import { useParams } from 'react-router-dom'
import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Icon from '../components/ui/Icon'
import QuizRunner from '../components/quiz/QuizRunner'
import ResultReview from '../components/quiz/ResultReview'
import ScoreRing from '../components/quiz/ScoreRing'
import NotFound from './NotFound'
import { getTestById, TEST_TYPES } from '../data/practiceTests'
import { prepareQuestions, grade, formatTime } from '../utils/quiz'
import { saveTestResult } from '../services/testService'
import { reward, XP } from '../services/rewardService'
import { useT } from '../hooks/useT'
import { tr } from '../i18n/core'

// Test sahifasi 3 holatda bo'ladi: intro → running → done
export default function PracticeTest() {
  const { t } = useT()
  const { testId } = useParams()
  const test = getTestById(testId)
  const [phase, setPhase] = useState('intro')
  const [questions, setQuestions] = useState([])
  const [result, setResult] = useState(null)
  const [attempt, setAttempt] = useState(0) // QuizRunner'ni qayta boshlash uchun key

  if (!test) return <NotFound />

  const start = () => {
    setQuestions(prepareQuestions(test.questions))
    setResult(null)
    setAttempt((a) => a + 1)
    setPhase('running')
  }

  const handleFinish = async (answers, timeUsed) => {
    const graded = grade(questions, answers)
    setResult({ ...graded, timeUsed })
    setPhase('done')
    window.scrollTo(0, 0)
    await saveTestResult({
      testId: test.id,
      title: test.title,
      type: test.type,
      correct: graded.correct,
      total: graded.total,
      percent: graded.percent,
      timeUsed,
    })
    await reward(XP.TEST_DONE + graded.correct * XP.TEST_CORRECT, { label: tr("{title} yakunlandi", { title: tr(test.title) }) })
  }

  const type = TEST_TYPES[test.type]

  return (
    <div>
      <Button to="/practice" variant="ghost" size="sm" className="-ml-3 mb-2">
        <Icon name="arrowLeft" className="h-4 w-4" /> {t("Testlar ro'yxati")}
      </Button>
      <PageHeader title={t(test.title)} subtitle={`${type.emoji} ${t(type.label)} · ${test.level}`} />

      {phase === 'intro' && (
        <Card className="mx-auto max-w-xl">
          <p className="text-slate-600 dark:text-slate-300">{t(test.description)}</p>
          <ul className="mt-4 space-y-2 text-sm text-slate-600 dark:text-slate-300">
            <li>📝 {test.questions.length} {t("ta savol, har birida bitta to'g'ri javob")}</li>
            <li>{t("⏱️ Vaqt:")} {Math.round(test.duration / 60)} {t("daqiqa — vaqt tugasa test avtomatik yakunlanadi")}</li>
            <li>{t("💡 Oxirida har bir xato uchun o'zbekcha izoh ko'rasiz")}</li>
          </ul>
          <Button onClick={start} size="lg" className="mt-6 w-full">
            {t("Testni boshlash")}
          </Button>
        </Card>
      )}

      {phase === 'running' && (
        <QuizRunner
          key={attempt}
          questions={questions}
          duration={test.duration}
          passage={test.passage}
          onFinish={handleFinish}
        />
      )}

      {phase === 'done' && result && (
        <div className="mx-auto max-w-2xl space-y-6">
          <Card className="flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
            <ScoreRing percent={result.percent} />
            <div className="flex-1">
              <h2 className="text-xl font-bold">
                {result.percent >= 80 ? t("Zo'r natija! 🎉") : result.percent >= 50 ? t("Yaxshi, davom eting! 💪") : t("Mashq qilishda davom eting 📚")}
              </h2>
              <p className="mt-1 text-slate-500 dark:text-slate-400">
                {result.total} {t("ta savoldan")} <b className="text-slate-800 dark:text-slate-100">{result.correct}</b> {t("tasiga to'g'ri javob berdingiz.")}
                {result.timeUsed != null && ` ${t("Sarflangan vaqt: {time}.", { time: formatTime(result.timeUsed) })}`}
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
                <Button onClick={start}>
                  <Icon name="refresh" className="h-4 w-4" /> {t("Qayta topshirish")}
                </Button>
                <Button to="/practice" variant="secondary">
                  {t("Boshqa testlar")}
                </Button>
              </div>
            </div>
          </Card>
          <ResultReview details={result.details} />
        </div>
      )}
    </div>
  )
}
