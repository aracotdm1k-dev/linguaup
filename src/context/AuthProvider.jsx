import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './authContext'
import * as auth from '../services/authService'
import { startAutoSync, initialSync, pushNow, unlink, linkedUsername, getSyncStatus } from '../services/syncService'

// Dastur ochilganda: kirgan foydalanuvchini aniqlaydi va natijalarini serverdan olib keladi.
// Agar bu qurilmada avval kirilgan bo'lsa, sinxronlash tugaguncha (ko'pi bilan 4 soniya)
// sahifalar ko'rsatilmaydi — shunda ular yangi ma'lumotni ko'radi.
export default function AuthProvider({ children }) {
  const wasLinked = Boolean(linkedUsername())
  const [state, setState] = useState({ user: null, ready: !wasLinked, available: true })
  const [sync, setSync] = useState(getSyncStatus())

  useEffect(() => {
    const onSync = (e) => setSync(e.detail)
    window.addEventListener('linguaup:sync', onSync)
    return () => window.removeEventListener('linguaup:sync', onSync)
  }, [])

  useEffect(() => {
    let alive = true
    const stopAuto = startAutoSync()
    ;(async () => {
      const me = await auth.getMe()
      if (!alive) return
      if (me.error === 'NO_DATABASE') return setState({ user: null, ready: true, available: false })
      if (!me.user) return setState((s) => ({ ...s, ready: true }))
      const result = await Promise.race([initialSync(me.user.username), new Promise((ok) => setTimeout(() => ok({ ok: false }), 4000))])
      if (!alive) return
      setState({ user: me.user, ready: true, available: true })
      // Sahifalar allaqachon ko'rsatilgan bo'lsa va ma'lumot o'zgargan bo'lsa — bir marta yangilaymiz
      if (!wasLinked && result.changed) window.location.reload()
    })()
    return () => {
      alive = false
      stopAuto()
    }
  }, [wasLinked])

  const finishLogin = useCallback(async (res) => {
    if (!res.ok) return res
    await initialSync(res.user.username)
    window.location.assign('/') // yangi ma'lumot bilan toza boshlash
    return res
  }, [])

  const value = useMemo(
    () => ({
      ...state,
      sync,
      login: async (u, p) => finishLogin(await auth.login(u, p)),
      register: async (u, p) => finishLogin(await auth.register(u, p)),
      logout: async () => {
        await unlink()
        await auth.logout()
        window.location.assign('/')
      },
      syncNow: async () => {
        const r = await initialSync(state.user.username)
        if (r.changed) window.location.reload()
        else await pushNow()
        return r
      },
    }),
    [state, sync, finishLogin],
  )

  if (!state.ready) {
    return (
      <div className="grid min-h-screen place-items-center">
        <div className="flex flex-col items-center gap-3">
          <span className="grid h-12 w-12 animate-pulse place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-indigo-600 font-extrabold text-white">LU</span>
        </div>
      </div>
    )
  }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
