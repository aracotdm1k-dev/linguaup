import Card from '../ui/Card'
import Button from '../ui/Button'
import { useT } from '../../hooks/useT'
import { useInstall } from '../../hooks/useInstall'

// Profil sahifasidagi "Ilovani o'rnatish" bo'limi
export default function InstallCard() {
  const { t } = useT()
  const { installed, canPrompt, ios, install } = useInstall()

  if (installed) {
    return (
      <Card>
        <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">{t("Ilova o'rnatilgan ✓")}</p>
      </Card>
    )
  }

  return (
    <Card className="space-y-3">
      <h2 className="font-bold">📲 {t("Ilovani o'rnatish")}</h2>
      <p className="text-sm text-slate-500 dark:text-slate-400">
        {t("LinguaUp'ni telefoningizning bosh ekraniga qo'ying: u ilova kabi ochiladi va internetsiz ham ishlaydi.")}
      </p>
      {canPrompt ? (
        <Button onClick={install}>{t("O'rnatish")}</Button>
      ) : (
        <p className="rounded-xl bg-slate-100 p-3 text-sm dark:bg-slate-800">
          {ios
            ? t("iPhone'da: Safari'da pastdagi «Ulashish» tugmasini bosing, so'ng «Bosh ekranga qo'shish» ni tanlang.")
            : t("Brauzer menyusidan «Ilovani o'rnatish» yoki «Bosh ekranga qo'shish» ni tanlang.")}
        </p>
      )}
    </Card>
  )
}
