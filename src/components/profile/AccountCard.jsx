import { useState } from 'react'
import Card from '../ui/Card'
import Button from '../ui/Button'
import { useT } from '../../hooks/useT'
import { useAuth } from '../../hooks/useAuth'
import { authErrorText } from '../../utils/authErrors'

// Profil sahifasidagi akkaunt bo'limi: holat, qo'lda sinxronlash, chiqish
export default function AccountCard() {
  const { t, lang } = useT()
  const { user, available, sync, logout, syncNow } = useAuth()
  const [busy, setBusy] = useState(false)

  const time = (ms) => new Date(ms).toLocaleTimeString(lang === 'uz' ? 'uz-UZ' : lang === 'ru' ? 'ru-RU' : 'en-GB', { hour: '2-digit', minute: '2-digit' })

  if (!user) {
    return (
      <Card className="space-y-3">
        <h2 className="font-bold">{t('Akkaunt')}</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {available
            ? t("Kirsangiz, natijalaringiz serverda saqlanadi va telefon bilan kompyuterda bir xil bo'ladi.")
            : t("Server bazasi hali ulanmagan. Natijalaringiz hozircha faqat shu brauzerda saqlanadi.")}
        </p>
        {available && <Button to="/login">{t("Kirish yoki ro'yxatdan o'tish")}</Button>}
      </Card>
    )
  }

  const line =
    sync.state === 'syncing'
      ? t('Saqlanmoqda...')
      : sync.state === 'error'
        ? `⚠️ ${authErrorText(t, sync.error)}`
        : sync.at
          ? `✅ ${t('Oxirgi saqlash: {time}', { time: time(sync.at) })}`
          : `✅ ${t('Serverga ulangan')}`

  return (
    <Card className="space-y-3">
      <h2 className="font-bold">{t('Akkaunt')}</h2>
      <p>
        {t('Kirilgan:')} <b>@{user.username}</b>
      </p>
      <p className="text-sm text-slate-500 dark:text-slate-400">{line}</p>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="secondary"
          disabled={busy}
          onClick={async () => {
            setBusy(true)
            await syncNow()
            setBusy(false)
          }}
        >
          {t('Hozir sinxronlash')}
        </Button>
        <Button variant="ghost" onClick={logout}>
          {t('Chiqish')}
        </Button>
      </div>
      <p className="text-xs text-slate-400">{t("Chiqsangiz, natijalar bu qurilmadan o'chadi (serverda saqlanib qoladi).")}</p>
    </Card>
  )
}
