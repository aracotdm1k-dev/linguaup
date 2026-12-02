import SpeakButton from './SpeakButton'
import { useT } from '../../hooks/useT'
import { wordMeaning } from '../../utils/wordText'

// Ikki tomonli karta. Old tomonda — so'z, orqada — tarjima va misol.
// Aylanish CSS 3D transform bilan qilingan (index.css dagi yordamchi klasslar).
// Diqqat: karta ichida talaffuz <button>i bor. HTMLda tugma ichida tugma bo'lishi
// mumkin emas, shuning uchun kartaning o'zi role="button" li <div>.
export default function Flashcard({ word, flipped, onFlip }) {
  const { t, lang } = useT()
  const face =
    'backface-hidden absolute inset-0 flex flex-col items-center justify-center rounded-3xl p-6 text-center shadow-lg ring-1'

  return (
    <div className="perspective h-72 w-full sm:h-80">
      <div
        role="button"
        tabIndex={0}
        onClick={onFlip}
        onKeyDown={(e) => {
          // Klaviatura bilan ham aylantirish mumkin bo'lsin (Enter yoki Bo'sh joy)
          if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault()
            onFlip()
          }
        }}
        aria-label={flipped ? t("Kartani orqaga qaytarish") : t("Tarjimani ko'rish uchun aylantirish")}
        className={`preserve-3d relative h-full w-full cursor-pointer rounded-3xl transition-transform duration-500 focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/40 ${
          flipped ? 'rotate-y-180' : ''
        }`}
      >
        {/* OLD TOMON */}
        <div className={`${face} bg-white ring-slate-200 dark:bg-slate-900 dark:ring-slate-800`}>
          <span className="absolute left-4 top-4 rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-bold text-brand-700 dark:bg-brand-500/10 dark:text-brand-300">
            {word.level}
          </span>
          <p className="text-4xl font-extrabold tracking-tight sm:text-5xl" lang="en">
            {word.word}
          </p>
          <div className="mt-3 flex items-center gap-1">
            <span className="font-mono text-lg text-slate-500 dark:text-slate-400">{word.ipa}</span>
            <SpeakButton text={word.word} />
          </div>
          <p className="absolute bottom-4 text-xs text-slate-400">{t("Tarjimani ko'rish uchun bosing")}</p>
        </div>

        {/* ORQA TOMON */}
        <div
          className={`${face} rotate-y-180 bg-gradient-to-br from-brand-600 to-indigo-700 text-white ring-transparent`}
        >
          <p className="text-sm uppercase tracking-wider text-brand-100" lang="en">
            {word.word}
          </p>
          <p className="mt-2 text-3xl font-bold sm:text-4xl">{wordMeaning(word, lang)}</p>
          <div className="mt-6 flex items-start gap-2 rounded-2xl bg-white/10 px-4 py-3 text-left">
            <p className="italic text-brand-50" lang="en">
              “{word.example}”
            </p>
            <SpeakButton
              text={word.example}
              label={t("Misol gapni eshitish")}
              className="shrink-0 !p-1.5 !text-white hover:!bg-white/20"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
