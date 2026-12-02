import { useEffect, useRef, useState } from 'react'
import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Icon from '../components/ui/Icon'
import BackLink from '../components/ui/BackLink'
import SpeakButton from '../components/flashcards/SpeakButton'
import { aiScenarios } from '../data/aiScenarios'
import { sendChat, getSpeakingReport } from '../services/aiService'
import { aiErrorText } from '../utils/aiErrors'
import { getLatestPlacement } from '../services/testService'
import { logActivity } from '../services/activityService'
import { reward, XP } from '../services/rewardService'
import { useSpeech } from '../hooks/useSpeech'
import { useSpeechRecognition } from '../hooks/useSpeechRecognition'
import { useT } from '../hooks/useT'

const MAX_USER_TURNS = 20 // bir sessiyadagi xabarlar chegarasi (xarajatni nazorat qilish uchun)
const MIN_FOR_REPORT = 3

export default function AiChat() {
  const { t, lang } = useT()
  const [scenario, setScenario] = useState(null)
  const [level, setLevel] = useState('B1')
  const [messages, setMessages] = useState([]) // { role, content, correction? }
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [autoSpeak, setAutoSpeak] = useState(true)
  const [report, setReport] = useState(null)
  const bottomRef = useRef(null)
  const { speak } = useSpeech()

  const userTurns = messages.filter((m) => m.role === 'user').length

  // Daraja testi natijasi bo'lsa — AI shu darajaga moslashadi
  useEffect(() => {
    getLatestPlacement().then((p) => p && setLevel(p.level))
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, loading, report])

  const begin = (s) => {
    setScenario(s)
    setMessages([{ role: 'assistant', content: s.greeting }])
    setReport(null)
    setError(null)
    if (autoSpeak) speak(s.greeting)
  }

  const send = async (text) => {
    const content = text.trim()
    if (!content || loading || userTurns >= MAX_USER_TURNS) return
    const next = [...messages, { role: 'user', content }]
    setMessages(next)
    setInput('')
    setError(null)
    setLoading(true)
    try {
      // Serverga faqat role va content yuboriladi (tuzatishlar emas)
      const data = await sendChat({ scenario: scenario.id, level, lang, messages: next.map(({ role, content }) => ({ role, content })) })
      setMessages((list) => {
        const copy = [...list]
        copy[copy.length - 1] = { ...copy.at(-1), correction: data.correction } // tuzatish foydalanuvchi xabariga biriktiriladi
        return [...copy, { role: 'assistant', content: data.reply }]
      })
      if (autoSpeak) speak(data.reply)
    } catch (e) {
      setError(aiErrorText(t, e))
    } finally {
      setLoading(false)
    }
  }

  const mic = useSpeechRecognition({ onFinal: (text) => send(text) })

  const finish = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getSpeakingReport({ scenario: scenario.id, level, lang, messages: messages.map(({ role, content }) => ({ role, content })) })
      setReport(data)
      await logActivity('speaking')
      await reward(XP.SPEAKING_DONE + 10, { label: t("AI bilan suhbat yakunlandi") })
    } catch (e) {
      setError(aiErrorText(t, e))
    } finally {
      setLoading(false)
    }
  }

  // ── 1) Stsenariy tanlash ────────────────────────────────────
  if (!scenario) {
    return (
      <div className="mx-auto max-w-2xl">
        <BackLink to="/speaking">{t("Speaking")}</BackLink>
        <PageHeader title={t("AI bilan suhbat")} subtitle={t("Ovoz chiqarib gapiring — AI javob beradi va xatolaringizni tuzatadi")} />
        <div className="grid gap-3 sm:grid-cols-2">
          {aiScenarios.map((s) => (
            <button key={s.id} type="button" onClick={() => begin(s)} className="group text-left">
              <Card className="h-full transition group-hover:-translate-y-0.5 group-hover:shadow-md">
                <p className="text-3xl">{s.icon}</p>
                <h3 className="mt-2 font-bold">{t(s.title)}</h3>
                <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{t(s.text)}</p>
              </Card>
            </button>
          ))}
        </div>
        <Card className="mt-4 text-sm text-slate-500 dark:text-slate-400">
          <p>
            {t("🎚️ AI darajasi:")} <b className="text-slate-800 dark:text-slate-100">{level}</b> {t("(daraja testingizga qarab)")}
          </p>
          <p className="mt-1">{t("🔒 Yozgan va gapirgan gaplaringiz javob olish uchun AI xizmatiga (Google Gemini yoki Anthropic Claude) yuboriladi. Shaxsiy ma'lumot yozmang.")}</p>
        </Card>
      </div>
    )
  }

  // ── 2) Suhbat ───────────────────────────────────────────────
  return (
    <div className="mx-auto flex max-w-2xl flex-col">
      <div className="mb-3 flex items-center justify-between gap-2">
        <button type="button" onClick={() => setScenario(null)} className="flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200">
          <Icon name="arrowLeft" className="h-4 w-4" /> {t("Stsenariylar")}
        </button>
        <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-500">
          <input type="checkbox" checked={autoSpeak} onChange={(e) => setAutoSpeak(e.target.checked)} className="h-4 w-4 accent-brand-600" />
          {t("Javobni ovoz chiqarib o'qish")}
        </label>
      </div>
      <h1 className="mb-4 text-xl font-bold">
        {scenario.icon} {t(scenario.title)} <span className="text-sm font-medium text-slate-400">· {level}</span>
      </h1>

      <div className="space-y-3" aria-live="polite">
        {messages.map((m, i) => (
          <div key={i} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-2.5 ${
                m.role === 'user' ? 'rounded-br-md bg-brand-600 text-white' : 'rounded-bl-md bg-white shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800'
              }`}
              lang="en"
            >
              {m.content}
              {m.role === 'assistant' && <SpeakButton text={m.content} className="-my-1 ml-1 !p-1 align-middle" />}
            </div>
            {/* Xato tuzatish: foydalanuvchi xabari ostida */}
            {m.correction?.has_error && (
              <div className="mt-1 max-w-[85%] rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:bg-amber-500/10 dark:text-amber-100">
                <p>
                  ✏️ <span lang="en" className="font-semibold">{m.correction.corrected}</span>
                </p>
                <p className="mt-0.5 text-amber-800/80 dark:text-amber-200/80">{m.correction.tip}</p>
              </div>
            )}
            {m.correction && !m.correction.has_error && <p className="mt-1 text-xs text-emerald-600">{t("✓ Xatosiz")}</p>}
          </div>
        ))}
        {loading && (
          <div className="flex gap-1 px-2 py-3" aria-label={t("AI yozmoqda")}>
            {[0, 150, 300].map((d) => (
              <span key={d} className="h-2 w-2 animate-bounce rounded-full bg-slate-400" style={{ animationDelay: `${d}ms` }} />
            ))}
          </div>
        )}
        {error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">{error}</p>}
        <div ref={bottomRef} />
      </div>

      {report ? (
        <ReportCard report={report} onRestart={() => begin(scenario)} />
      ) : (
        <div className="sticky bottom-20 mt-4 space-y-2 rounded-2xl bg-slate-50/95 pt-2 backdrop-blur lg:bottom-4 dark:bg-slate-950/95">
          {mic.listening && <p className="px-1 text-sm italic text-slate-500">🎙️ {mic.interim || 'Tinglayapman...'}</p>}
          {mic.error && <p className="px-1 text-sm text-rose-600">{mic.error}</p>}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              send(input)
            }}
            className="flex items-center gap-2"
          >
            {mic.supported && (
              <button
                type="button"
                onClick={mic.listening ? mic.stop : mic.start}
                disabled={loading || userTurns >= MAX_USER_TURNS}
                aria-pressed={mic.listening}
                aria-label={mic.listening ? t("Tinglashni to'xtatish") : t("Gapirish")}
                className={`grid h-12 w-12 shrink-0 place-items-center rounded-full text-white shadow-md transition disabled:opacity-50 ${
                  mic.listening ? 'animate-pulse bg-rose-600' : 'bg-gradient-to-br from-rose-500 to-pink-600 hover:scale-105'
                }`}
              >
                <Icon name={mic.listening ? 'stop' : 'mic'} className="h-5 w-5" />
              </button>
            )}
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading || userTurns >= MAX_USER_TURNS}
              lang="en"
              aria-label={t("Xabar")}
              placeholder={mic.supported ? t("Gapiring yoki yozing...") : t("Inglizcha yozing...")}
              className="h-12 min-w-0 flex-1 rounded-full border-0 bg-white px-5 shadow-sm outline-none ring-1 ring-slate-200 focus:ring-2 focus:ring-brand-500 dark:bg-slate-900 dark:ring-slate-800"
            />
            <Button type="submit" disabled={!input.trim() || loading} className="h-12 !rounded-full" aria-label={t("Yuborish")}>
              <Icon name="arrowRight" className="h-5 w-5" />
            </Button>
          </form>
          <div className="flex items-center justify-between px-1 text-xs text-slate-400">
            <span>
              {userTurns}/{MAX_USER_TURNS} {t("xabar")}
            </span>
            <button
              type="button"
              onClick={finish}
              disabled={userTurns < MIN_FOR_REPORT || loading}
              className="font-semibold text-brand-600 disabled:text-slate-400 dark:text-brand-400"
              title={userTurns < MIN_FOR_REPORT ? t("Baho uchun kamida {MIN_FOR_REPORT} ta javob bering", { MIN_FOR_REPORT }) : ''}
            >
              {t("Yakunlash va baho olish →")}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// Suhbat yakunidagi baho kartasi
function ReportCard({ report, onRestart }) {
  const { t } = useT()
  const criteria = [
    ['Fluency', report.fluency],
    ['Vocabulary', report.vocabulary],
    ['Grammar', report.grammar],
  ]
  return (
    <Card className="mt-5 space-y-4">
      <div className="text-center">
        <p className="text-sm text-slate-500">{t("Taxminiy IELTS Speaking")}</p>
        <p className="text-5xl font-extrabold text-brand-600 dark:text-brand-400">{report.overall}</p>
        <p className="mt-1 text-xs text-slate-400">{t("Talaffuz baholanmagan · bu rasmiy natija emas")}</p>
      </div>
      <div className="grid grid-cols-3 gap-2 text-center">
        {criteria.map(([k, v]) => (
          <div key={k} className="rounded-xl bg-slate-50 p-2 dark:bg-slate-800">
            <p className="text-xl font-bold">{v}</p>
            <p className="text-xs text-slate-500">{k}</p>
          </div>
        ))}
      </div>
      <p>{report.summary}</p>
      <div>
        <h3 className="mb-1 font-bold text-emerald-600">{t("💪 Kuchli tomonlar")}</h3>
        <ul className="list-inside list-disc space-y-1 text-sm">{report.strengths.map((s) => <li key={s}>{s}</li>)}</ul>
      </div>
      <div>
        <h3 className="mb-1 font-bold text-amber-600">{t("🎯 Ustida ishlash kerak")}</h3>
        <ul className="list-inside list-disc space-y-1 text-sm">{report.improvements.map((s) => <li key={s}>{s}</li>)}</ul>
      </div>
      <div>
        <h3 className="mb-1 font-bold">{t("🗣️ Foydali iboralar")}</h3>
        <div className="flex flex-wrap gap-1.5">
          {report.useful_phrases.map((p) => (
            <span key={p} lang="en" className="rounded-lg bg-slate-100 px-2.5 py-1 text-sm dark:bg-slate-800">{p}</span>
          ))}
        </div>
      </div>
      <p className="text-center font-semibold text-amber-500">+{XP.SPEAKING_DONE + 10} XP</p>
      <Button className="w-full" onClick={onRestart}>
        <Icon name="refresh" className="h-4 w-4" /> {t("Yangi suhbat")}
      </Button>
    </Card>
  )
}
