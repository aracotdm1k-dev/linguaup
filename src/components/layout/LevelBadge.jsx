import ProgressBar from '../ui/ProgressBar'
import { levelTitle } from '../../utils/levels'
import { useT } from '../../hooks/useT'

// XP darajasi kartochkasi (yon panel va bosh sahifada)
export default function LevelBadge({ level, compact = false }) {
  const { t } = useT()
  if (!level) return null
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between text-sm">
        <span className="font-bold">
          {t("Level")} {level.level}
          {!compact && <span className="ml-1.5 font-normal text-slate-500 dark:text-slate-400">· {levelTitle(level.level)}</span>}
        </span>
        <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
          {level.current}/{level.needed} XP
        </span>
      </div>
      <ProgressBar value={level.current} max={level.needed} color="bg-gradient-to-r from-amber-400 to-orange-500" />
    </div>
  )
}
