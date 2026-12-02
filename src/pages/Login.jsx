import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import { useT } from '../hooks/useT'
import { useAuth } from '../hooks/useAuth'
import { authErrorText } from '../utils/authErrors'

// Kirish va ro'yxatdan o'tish — bitta sahifada ikki rejim
export default function Login() {
  const { t } = useT()
  const { user, available, login, register } = useAuth()
  const [mode, setMode] = useState('login')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  if (user) return <Navigate to="/profile" replace />

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    const res = await (mode === 'login' ? login : register)(username, password)
    // Muvaffaqiyatli bo'lsa, AuthProvider sahifani o'zi yangilaydi
    if (!res.ok) {
      setError(authErrorText(t, res.error))
      setBusy(false)
    }
  }

  const input =
    'mt-1.5 w-full rounded-xl border-0 bg-slate-100 px-4 py-3 outline-none ring-brand-500 focus:ring-2 dark:bg-slate-800'
  const tab = (active) =>
    `flex-1 rounded-lg px-3 py-2 text-sm font-semibold transition ${active ? 'bg-white shadow-sm dark:bg-slate-700' : 'text-slate-500 dark:text-slate-400'}`

  return (
    <div className="mx-auto max-w-md">
      <PageHeader title={t('Akkaunt')} subtitle={t("Natijalaringizni serverda saqlang va istalgan qurilmada davom eting")} />

      {!available ? (
        <Card className="text-sm text-slate-600 dark:text-slate-300">
          <p className="font-semibold">🛠️ {t('Server bazasi hali ulanmagan')}</p>
          <p className="mt-2">{t("Hozircha sayt natijalaringizni faqat shu brauzerda saqlaydi. Akkaunt ishlashi uchun sayt egasi Vercel'ga Upstash Redis bazasini ulashi kerak.")}</p>
        </Card>
      ) : (
        <Card>
          <div className="mb-5 flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800" role="tablist">
            <button type="button" role="tab" aria-selected={mode === 'login'} className={tab(mode === 'login')} onClick={() => { setMode('login'); setError(null) }}>
              {t('Kirish')}
            </button>
            <button type="button" role="tab" aria-selected={mode === 'register'} className={tab(mode === 'register')} onClick={() => { setMode('register'); setError(null) }}>
              {t("Ro'yxatdan o'tish")}
            </button>
          </div>

          <form onSubmit={submit} className="space-y-4">
            <label className="block">
              <span className="text-sm font-semibold">{t('Username')}</span>
              <input
                className={input}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                maxLength={20}
                required
                placeholder="shodiyor_01"
              />
            </label>
            <label className="block">
              <span className="text-sm font-semibold">{t('Parol')}</span>
              <input
                className={input}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                minLength={8}
                maxLength={128}
                required
              />
            </label>

            {mode === 'register' && (
              <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-500/10 dark:text-amber-100">
                ⚠️ {t("Email so'ralmaydi, shuning uchun parolni unutsangiz tiklab bo'lmaydi. Uni yaxshilab eslab qoling.")}
              </p>
            )}
            {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">{error}</p>}

            <Button type="submit" size="lg" className="w-full" disabled={busy}>
              {busy ? t('Kuting...') : mode === 'login' ? t('Kirish') : t("Ro'yxatdan o'tish")}
            </Button>
          </form>

          <p className="mt-4 text-xs text-slate-400">
            {t("Hozirgacha yig'gan natijalaringiz akkauntingizga qo'shiladi, hech narsa yo'qolmaydi.")}
          </p>
        </Card>
      )}
    </div>
  )
}
