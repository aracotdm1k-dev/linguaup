import { useState } from 'react'
import Card from '../ui/Card'
import Button from '../ui/Button'
import { useT } from '../../hooks/useT'

// "Do'stlarga ulashish": telefonda tizimning ulashish oynasi, kompyuterda havola nusxalanadi
export default function ShareCard() {
  const { t } = useT()
  const [copied, setCopied] = useState(false)

  const share = async () => {
    const data = {
      title: 'LinguaUp',
      text: t("LinguaUp — IELTS va CEFR uchun bepul ingliz tili mashq platformasi"),
      url: window.location.origin,
    }
    try {
      if (navigator.share) return await navigator.share(data)
      await navigator.clipboard.writeText(`${data.text}\n${data.url}`)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      /* foydalanuvchi oynani yopdi — hech narsa qilmaymiz */
    }
  }

  return (
    <Card className="flex items-center gap-4">
      <span className="text-3xl" aria-hidden="true">
        🤝
      </span>
      <div className="flex-1">
        <p className="font-bold">{t("Do'stlarga ulashish")}</p>
        <p className="text-sm text-slate-500 dark:text-slate-400">{t("Do'stlaringizga yuboring, ular ham ingliz tilini o'rgansin.")}</p>
      </div>
      <Button variant="secondary" size="sm" onClick={share}>
        {copied ? t('Havola nusxalandi ✓') : t('Ulashish')}
      </Button>
    </Card>
  )
}
