import { useCallback, useEffect, useState } from 'react'

// Servisdan async ma'lumot yuklash uchun qisqa hook.
// const { data, reload } = useAsync(() => getProfile(), [])
export function useAsync(fn, deps = []) {
  const [data, setData] = useState(null)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const load = useCallback(fn, deps)

  const reload = useCallback(() => load().then(setData), [load])

  useEffect(() => {
    let alive = true
    load().then((d) => alive && setData(d))
    return () => {
      alive = false
    }
  }, [load])

  return { data, reload, setData }
}
