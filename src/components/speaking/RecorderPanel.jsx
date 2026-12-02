import { useEffect } from 'react'
import Icon from '../ui/Icon'
import { useRecorder } from '../../hooks/useRecorder'
import { useStopwatch } from '../../hooks/useStopwatch'
import { formatTime } from '../../utils/quiz'
import { useT } from '../../hooks/useT'

// Ovoz yozish paneli: katta mikrofon tugmasi, sekundomer va qayta eshitish.
// maxSeconds — shu vaqtdan keyin yozuv avtomatik to'xtaydi.
export default function RecorderPanel({ maxSeconds = 60, onRecorded }) {
  const { t } = useT()
  const { supported, recording, audioUrl, error, start, stop } = useRecorder()
  const elapsed = useStopwatch(recording)

  useEffect(() => {
    if (recording && elapsed >= maxSeconds) stop()
  }, [recording, elapsed, maxSeconds, stop])

  useEffect(() => {
    if (audioUrl) onRecorded?.()
  }, [audioUrl]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!supported) {
    return (
      <p className="rounded-xl bg-slate-100 p-3 text-center text-sm text-slate-500 dark:bg-slate-800">
        {t("Bu brauzerda ovoz yozib bo'lmaydi — javobingizni baland ovozda ayting, taymerga qarab mashq qiling.")}
      </p>
    )
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <button
        type="button"
        onClick={recording ? stop : start}
        aria-pressed={recording}
        aria-label={recording ? t("Yozishni to'xtatish") : t("Javobni yozib olish")}
        className={`grid h-16 w-16 place-items-center rounded-full text-white shadow-lg transition hover:scale-105 ${
          recording ? 'animate-pulse bg-rose-600 shadow-rose-600/30' : 'bg-gradient-to-br from-rose-500 to-pink-600 shadow-rose-500/30'
        }`}
      >
        <Icon name={recording ? 'stop' : 'mic'} className="h-7 w-7" />
      </button>
      <p className="text-sm font-medium tabular-nums text-slate-500 dark:text-slate-400">
        {recording ? t("● Yozilmoqda {p1} / {p2}", { p1: formatTime(elapsed), p2: formatTime(maxSeconds) }) : audioUrl ? t("Javobingizni eshiting:") : t("Bosing va gapiring")}
      </p>
      {audioUrl && !recording && <audio controls src={audioUrl} className="w-full max-w-sm" />}
      {error && <p className="text-sm text-rose-600">{error}</p>}
    </div>
  )
}
