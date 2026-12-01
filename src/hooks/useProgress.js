import { useCallback, useEffect, useState } from 'react'
import { getActivitySummary } from '../services/activityService'
import { levelFromXP } from '../utils/levels'

// XP, daraja va streakni o'qiydigan hook.
// rewardService "linguaup:progress" hodisasini yuborganda avtomatik yangilanadi.
export function useProgress() {
  const [data, setData] = useState(null)

  const load = useCallback(async () => {
    const a = await getActivitySummary()
    setData({ ...a, level: levelFromXP(a.totals.xp) })
  }, [])

  useEffect(() => {
    load()
    window.addEventListener('linguaup:progress', load)
    return () => window.removeEventListener('linguaup:progress', load)
  }, [load])

  return data
}
