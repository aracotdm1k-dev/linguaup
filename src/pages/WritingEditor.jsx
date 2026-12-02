import { useEffect, useMemo, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import ProgressBar from '../components/ui/ProgressBar'
import BackLink from '../components/ui/BackLink'
import Timer from '../components/quiz/Timer'
import NotFound from './NotFound'
import { writingPrompts, linkingPhrases, selfChecklist } from '../data/writingPrompts'
import { analyzeText } from '../utils/textStats'
import { formatTime } from '../utils/quiz'
import { useTimer } from '../hooks/useTimer'
import { getDraft, saveDraft, saveEssay } from '../services/writingService'
import { reward, toast, XP } from '../services/rewardService'
import { useT } from '../hooks/useT'

export default function WritingEditor() {
  const { t } = useT()
  const { promptId } = useParams()
  const prompt = writingPrompts.find((p) => p.id === promptId)
  const [text, setText] = useState('')
  const [started, setStarted] = useState(false) // taymer birinchi harfdan boshlanadi
  const [checked, setChecked] = useState([])
  const [finished, setFinished] = useState(null)
  const areaRef = useRef(null)

  const total = (prompt?.minutes ?? 0) * 60
  const remaining = useTimer(total, {
    running: started && !finished,
    onExpire: () => toast({ kind: 'info', title: t("⏰ Vaqt tugadi"), text: t("Imtihonda shu yerda to'xtardingiz. Xohlasangiz, yakunlang.") }),
  })

  // Saqlangan qoralamani yuklash
  useEffect(() => {
    if (prompt) getDraft(prompt.id).then(setText)
  }, [prompt])

  // Har bir o'zgarishdan 0.5 soniya o'tib qoralamani saqlaymiz (debounce)
  useEffect(() => {
    if (!prompt || finished) return
    const id = setTimeout(() => saveDraft(prompt.id, text), 500)
    return () => clearTimeout(id)
  }, [text, prompt, finished])

  const stats = useMemo(() => analyzeText(text), [text])

  if (!prompt) return <NotFound />

  // Iborani kursor turgan joyga qo'shish
  const insert = (phrase) => {
    const el = areaRef.current
    const start = el?.selectionStart ?? text.length
    const end = el?.selectionEnd ?? text.length
    const before = text.slice(0, start)
    const spacer = before && !/\s$/.test(before) ? ' ' : ''
    const next = before + spacer + phrase + ' ' + text.slice(end)
    setText(next)
    if (!started) setStarted(true)
    requestAnimationFrame(() => {
      el?.focus()
      const pos = (before + spacer + phrase + ' ').length
      el?.setSelectionRange(pos, pos)
    })
  }

  const finish = async () => {
    const essay = await saveEssay({
      promptId: prompt.id,
      title: prompt.title,
      text,
      words: stats.words,
      timeUsed: started ? total - remaining : 0,
      checklist: checked.length,
    })
    setFinished(essay)
    window.scrollTo(0, 0)
    await reward(XP.WRITING_DONE, { label: t("Essay yakunlandi") })
  }

  const enough = stats.words >= prompt.minWords

  if (finished) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <BackLink to="/writing">{t("Writing")}</BackLink>
        <Card className="text-center">
          <p className="text-5xl">✍️</p>
          <h1 className="mt-2 text-2xl font-bold">{t("Essay saqlandi!")}</h1>
          <p className="mt-1 text-slate-500 dark:text-slate-400">
            {finished.words} {t("so'z ·")} {formatTime(finished.timeUsed)} {t("· o'z-o'zini tekshirish:")} {finished.checklist}/{selfChecklist.length}
          </p>
          <p className="mt-1 font-semibold text-amber-500">+{XP.WRITING_DONE} XP</p>
        </Card>
        <Feedback stats={stats} minWords={prompt.minWords} />
        <div className="flex gap-2">
          <Button to="/writing" className="flex-1">
            {t("Boshqa mavzu")}
          </Button>
          <Button to="/dashboard" variant="secondary" className="flex-1">
            {t("Natijalar")}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <BackLink to="/writing">{t("Writing")}</BackLink>
      <PageHeader title={t(prompt.title)} subtitle={t("{task} · {type} · kamida {minWords} so'z", { task: prompt.task, type: prompt.type, minWords: prompt.minWords })}>
        {started ? <Timer seconds={remaining} /> : <span className="text-sm text-slate-400">⏱️ {prompt.minutes}{t(":00 — yozishni boshlaganingizda ishga tushadi")}</span>}
      </PageHeader>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Card className="!bg-violet-50 !ring-violet-200 dark:!bg-violet-500/10 dark:!ring-violet-500/30">
            <p className="font-medium leading-relaxed" lang="en">
              {prompt.prompt}
            </p>
            <p className="mt-2 text-sm text-violet-800 dark:text-violet-200">💡 {t(prompt.tip)}</p>
          </Card>

          <div>
            <textarea
              ref={areaRef}
              value={text}
              onChange={(e) => {
                setText(e.target.value)
                if (!started) setStarted(true)
              }}
              rows={16}
              lang="en"
              aria-label={t("Essay matni")}
              placeholder={t("Shu yerda yozing... Xatboshilarni bo'sh qator bilan ajrating.")}
              className="w-full resize-y rounded-2xl border-0 bg-white p-5 leading-relaxed shadow-sm outline-none ring-1 ring-slate-200 focus:ring-2 focus:ring-brand-500 dark:bg-slate-900 dark:ring-slate-800"
            />
            <div className="mt-2 flex items-center gap-3 text-sm">
              <ProgressBar value={stats.words} max={prompt.minWords} color={enough ? 'bg-emerald-500' : 'bg-brand-600'} />
              <span className={`shrink-0 font-semibold tabular-nums ${enough ? 'text-emerald-600' : ''}`}>
                {stats.words}/{prompt.minWords} {t("so'z")}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-400">{t("Qoralama avtomatik saqlanadi.")}</p>
          </div>

          <Feedback stats={stats} minWords={prompt.minWords} />

          <Button size="lg" className="w-full" onClick={finish} disabled={stats.words < 50}>
            {stats.words < 50 ? t("Yakunlash uchun kamida 50 so'z yozing") : t("Yakunlash va saqlash")}
          </Button>
        </div>

        {/* Yon panel: iboralar va o'z-o'zini tekshirish */}
        <div className="space-y-4">
          <Card>
            <h2 className="mb-1 font-bold">{t("Foydali iboralar")}</h2>
            <p className="mb-3 text-xs text-slate-400">{t("Bossangiz, matnga qo'shiladi")}</p>
            <div className="space-y-3">
              {linkingPhrases.map((g) => (
                <div key={g.group}>
                  <p className="mb-1 text-xs font-semibold text-slate-500">{t(g.group)}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {g.items.map((it) => (
                      <button
                        key={it}
                        type="button"
                        onClick={() => insert(it)}
                        lang="en"
                        className="rounded-lg bg-slate-100 px-2 py-1 text-xs font-medium hover:bg-brand-100 hover:text-brand-700 dark:bg-slate-800 dark:hover:bg-brand-500/20"
                      >
                        {it}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <h2 className="mb-3 font-bold">{t("O'zingizni tekshiring")}</h2>
            <ul className="space-y-2">
              {selfChecklist.map((c) => (
                <li key={c.id}>
                  <label className="flex cursor-pointer items-start gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={checked.includes(c.id)}
                      onChange={(e) => setChecked((list) => (e.target.checked ? [...list, c.id] : list.filter((x) => x !== c.id)))}
                      className="mt-0.5 h-4 w-4 accent-brand-600"
                    />
                    <span>
                      <span className="block text-[10px] font-bold uppercase text-slate-400">{t(c.group)}</span>
                      {t(c.text)}
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  )
}

// Jonli tahlil kartasi
function Feedback({ stats, minWords }) {
  const { t } = useT()
  const tips = []
  if (stats.words > 0 && stats.words < minWords) tips.push(t("Yana {p1} ta so'z kerak — imtihonda kam so'z uchun ball tushiriladi.", { p1: minWords - stats.words }))
  if (stats.words > 80 && stats.paragraphs < 3) tips.push(t("Matnni xatboshilarga bo'ling (bo'sh qator bilan): kirish, asosiy qismlar, xulosa."))
  if (stats.words > 80 && stats.linkersUsed.length < 3) tips.push(t("Ko'proq bog'lovchilar ishlating: However, Moreover, For example..."))
  if (stats.avgSentence > 28) tips.push(t("Gaplaringiz juda uzun — ba'zilarini ikkiga bo'ling."))
  if (stats.repeated.length) tips.push(t("Ko'p takrorlangan so'zlar: {p1}. Sinonim toping.", { p1: stats.repeated.map(([w, n]) => `${w} (${n})`).join(', ') }))

  const items = [
    [t("So'zlar"), stats.words],
    [t("Gaplar"), stats.sentences],
    [t("Xatboshilar"), stats.paragraphs],
    [t("O'rtacha gap uzunligi"), t("{n} so'z", { n: stats.avgSentence })],
    [t("Bog'lovchilar"), stats.linkersUsed.length],
    [t("Turli so'zlar"), `${stats.uniqueRatio}%`],
  ]

  return (
    <Card>
      <h2 className="mb-3 font-bold">{t("Avtomatik tahlil")}</h2>
      <dl className="grid grid-cols-3 gap-2 text-center">
        {items.map(([k, v]) => (
          <div key={k} className="rounded-xl bg-slate-50 p-2 dark:bg-slate-800">
            <dd className="text-lg font-bold">{v}</dd>
            <dt className="text-[11px] text-slate-500 dark:text-slate-400">{k}</dt>
          </div>
        ))}
      </dl>
      {tips.length > 0 && (
        <ul className="mt-3 space-y-1.5 text-sm text-amber-800 dark:text-amber-200">
          {tips.map((t) => (
            <li key={t}>• {t}</li>
          ))}
        </ul>
      )}
      <p className="mt-3 text-xs text-slate-400">{t("Bu taxminiy tahlil — rasmiy IELTS bahosi emas.")}</p>
    </Card>
  )
}
