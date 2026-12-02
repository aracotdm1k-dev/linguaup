import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Icon from '../components/ui/Icon'
import { useT } from '../hooks/useT'
import { tx } from '../i18n/core'

const features = [
  {
    icon: 'target',
    title: tx("Daraja testi"),
    text: tx("20 ta savol orqali CEFR darajangiz (A1–C1) va taxminiy IELTS ballingizni bilib oling."),
    to: '/placement',
  },
  {
    icon: 'cards',
    title: tx("So'z yodlash"),
    text: tx("Har bir darajada 30+ so'z: transkripsiya, tarjima, misol gap va talaffuz bilan."),
    to: '/words',
  },
  {
    icon: 'test',
    title: tx("Mashq testlari"),
    text: tx("Grammatika, lug'at va reading. Har bir xato uchun o'zbekcha izoh."),
    to: '/practice',
  },
  {
    icon: 'headphones',
    title: tx("Listening va Speaking"),
    text: tx("Gaplarni eshitib yozing, IELTS Speaking savollariga ovoz chiqarib javob bering."),
    to: '/listening',
  },
  {
    icon: 'pen',
    title: 'Writing',
    text: tx("IELTS Task 2 mavzulari: taymer, so'z sanagich va baholash mezonlari."),
    to: '/writing',
  },
  {
    icon: 'bolt',
    title: tx("XP va nishonlar"),
    text: tx("Har bir mashq uchun XP oling, darajangizni oshiring va nishonlar to'plang."),
    to: '/dashboard',
  },
]

// Yangi foydalanuvchilar uchun tanishtiruv sahifasi
export default function Landing() {
  const { t } = useT()
  return (
    <div className="space-y-12">
      {/* Hero qismi */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 to-indigo-700 px-6 py-12 text-white sm:px-10 sm:py-16">
        <div className="relative z-10 max-w-xl">
          <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider">
            IELTS · CEFR
          </span>
          <h1 className="mt-4 text-3xl font-extrabold leading-tight sm:text-5xl">
            {t("Ingliz tilini har kuni ozgina, lekin muntazam o'rganing")}
          </h1>
          <p className="mt-4 text-base text-brand-100 sm:text-lg">
            {t("LinguaUp — o'zbek yoshlari uchun bepul mashq platformasi. Darajangizni aniqlang, so'z yodlang va testlar bilan o'zingizni sinang.")}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button to="/welcome" size="lg" variant="secondary" className="!text-brand-700">
              {t("Boshlash")}
              <Icon name="arrowRight" className="h-4 w-4" />
            </Button>
            <Button to="/placement" size="lg" className="bg-white/10 ring-1 ring-white/30 hover:bg-white/20">
              {t("Darajamni aniqlash")}
            </Button>
          </div>
        </div>
        {/* Bezak doiralar */}
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10" />
        <div className="absolute -bottom-24 right-24 h-48 w-48 rounded-full bg-white/5" />
      </section>

      {/* Imkoniyatlar */}
      <section>
        <h2 className="mb-4 text-xl font-bold">{t("Platformada nimalar bor?")}</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {features.map((f) => (
            <Card key={f.title} className="group transition hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex items-start gap-4">
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
                  <Icon name={f.icon} />
                </div>
                <div>
                  <h3 className="font-semibold">{t(f.title)}</h3>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{t(f.text)}</p>
                  <Button to={f.to} variant="ghost" size="sm" className="-ml-3 mt-2 text-brand-600 dark:text-brand-400">
                    {t("O'tish")} <Icon name="arrowRight" className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Qanday ishlaydi */}
      <section>
        <h2 className="mb-4 text-xl font-bold">{t("3 qadamda boshlang")}</h2>
        <ol className="grid gap-4 sm:grid-cols-3">
          {[
            [t("Darajani aniqlang"), t("Daraja testini topshirib, qaysi so'zlardan boshlashni bilib oling.")],
            [t("Har kuni mashq qiling"), t("Kunlik maqsad qo'ying va streakni uzmang.")],
            [t("O'sishni kuzating"), t("Natijalar panelida rivojlanishingizni ko'ring.")],
          ].map(([title, text], i) => (
            <li key={title} className="rounded-2xl border border-dashed border-slate-300 p-5 dark:border-slate-700">
              <span className="text-sm font-bold text-brand-600 dark:text-brand-400">0{i + 1}</span>
              <h3 className="mt-1 font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{text}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
