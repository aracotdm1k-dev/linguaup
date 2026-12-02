import { useEffect, useState } from 'react'
import PageHeader from '../../components/ui/PageHeader'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Icon from '../../components/ui/Icon'
import BackLink from '../../components/ui/BackLink'
import LevelBar from '../../components/flashcards/LevelBar'
import { wordsByLevel } from '../../data/words'
import { shuffle } from '../../utils/srs'
import { formatTime } from '../../utils/quiz'
import { useLevel } from '../../hooks/useLevel'
import { saveMatchTime, getBestTimes } from '../../services/gameService'
import { reward, XP } from '../../services/rewardService'
import { useT } from '../../hooks/useT'
import { tr } from '../../i18n/core'
import { wordMeaning } from '../../utils/wordText'

const PAIRS = 6

// 12 ta plitka: 6 ta inglizcha so'z + ularning tarjimalari, aralashtirilgan
function makeTiles(level, lang) {
  const words = shuffle(wordsByLevel[level]).slice(0, PAIRS)
  return shuffle(
    words.flatMap((w) => [
      { key: `${w.id}-en`, pair: w.id, text: w.word, lang: 'en' },
      { key: `${w.id}-uz`, pair: w.id, text: wordMeaning(w, lang), lang },
    ]),
  )
}

export default function WordMatch() {
  const { t, lang } = useT()
  const [level, setLevel] = useLevel()
  const [tiles, setTiles] = useState(() => makeTiles(level, lang))
  const [selected, setSelected] = useState(null) // birinchi tanlangan plitka
  const [matched, setMatched] = useState([]) // topilgan juftliklar (pair id)
  const [wrong, setWrong] = useState([]) // silkinayotgan plitkalar
  const [startedAt, setStartedAt] = useState(null)
  const [elapsed, setElapsed] = useState(0)
  const [result, setResult] = useState(null) // { time, record }
  const [best, setBest] = useState({})

  const finished = matched.length === PAIRS

  useEffect(() => {
    getBestTimes().then(setBest)
  }, [result])

  // Sekundomer: birinchi bosishdan boshlanadi, o'yin tugaganda to'xtaydi
  useEffect(() => {
    if (!startedAt || finished) return
    const id = setInterval(() => setElapsed(Math.floor((Date.now() - startedAt) / 1000)), 250)
    return () => clearInterval(id)
  }, [startedAt, finished])

  // O'yin tugaganda natijani saqlash
  useEffect(() => {
    if (!finished || result) return
    const time = Math.max(1, Math.round((Date.now() - startedAt) / 1000))
    saveMatchTime(level, time).then((record) => setResult({ time, record }))
    reward(XP.MATCH_DONE, { label: tr("Moslashtirish o'yini") })
  }, [finished, result, startedAt, level])

  const restart = (l = level) => {
    setTiles(makeTiles(l, lang))
    setSelected(null)
    setMatched([])
    setWrong([])
    setStartedAt(null)
    setElapsed(0)
    setResult(null)
  }

  const click = (tile) => {
    if (matched.includes(tile.pair) || wrong.length) return
    if (!startedAt) setStartedAt(Date.now())
    if (!selected) return setSelected(tile)
    if (selected.key === tile.key) return setSelected(null)

    if (selected.pair === tile.pair) {
      setMatched((m) => [...m, tile.pair])
    } else {
      setWrong([selected.key, tile.key])
      setTimeout(() => setWrong([]), 450)
    }
    setSelected(null)
  }

  return (
    <div className="mx-auto max-w-2xl">
      <BackLink to="/words">{t("So'zlar")}</BackLink>
      <PageHeader title={t("Moslashtirish")} subtitle={t("So'zni tarjimasi bilan juftlang — iloji boricha tez!")}>
        <LevelBar
          value={level}
          onChange={(l) => {
            setLevel(l)
            restart(l)
          }}
        />
      </PageHeader>

      <div className="mb-4 flex items-center justify-between text-sm">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 font-semibold tabular-nums dark:bg-slate-800">
          <Icon name="clock" className="h-4 w-4" /> {formatTime(elapsed)}
        </span>
        <span className="text-slate-500 dark:text-slate-400">
          {best[level] != null ? t("Rekord: {time}", { time: formatTime(best[level]) }) : t("Hali rekord yo'q")} · {matched.length}/{PAIRS}
        </span>
      </div>

      {finished && result ? (
        <Card className="py-10 text-center">
          <p className="text-5xl">{result.record ? '🏆' : '⏱️'}</p>
          <h2 className="mt-3 text-2xl font-bold">{formatTime(result.time)}</h2>
          <p className="mt-1 text-slate-500 dark:text-slate-400">
            {result.record ? t("Yangi rekord! Ajoyib natija.") : t("Rekordingiz: {p1}. Yana urinib ko'ring!", { p1: formatTime(best[level]) })}
          </p>
          <p className="mt-1 font-semibold text-amber-500">+{XP.MATCH_DONE} XP</p>
          <Button className="mt-6" onClick={() => restart()}>
            <Icon name="refresh" className="h-4 w-4" /> {t("Yana o'ynash")}
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3">
          {tiles.map((t) => {
            const isMatched = matched.includes(t.pair)
            const isSelected = selected?.key === t.key
            const isWrong = wrong.includes(t.key)
            return (
              <button
                key={t.key}
                type="button"
                lang={t.lang}
                onClick={() => click(t)}
                disabled={isMatched}
                className={`flex min-h-[72px] items-center justify-center rounded-2xl px-3 py-4 text-center font-semibold ring-1 transition ${
                  isMatched
                    ? 'scale-95 bg-emerald-50 text-emerald-600 opacity-40 ring-emerald-200 dark:bg-emerald-500/10 dark:ring-emerald-500/30'
                    : isWrong
                      ? 'shake bg-rose-50 ring-2 ring-rose-500 dark:bg-rose-500/10'
                      : isSelected
                        ? 'bg-brand-50 ring-2 ring-brand-500 dark:bg-brand-500/10'
                        : 'bg-white ring-slate-200 hover:ring-brand-300 dark:bg-slate-900 dark:ring-slate-800'
                } ${t.lang === 'en' ? 'text-base' : 'text-sm'}`}
              >
                {t.text}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
