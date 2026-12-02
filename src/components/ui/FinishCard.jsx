import Card from './Card'
import Button from './Button'
import Icon from './Icon'
import ScoreRing from '../quiz/ScoreRing'
import { useT } from '../../hooks/useT'

// Mashq yakunidagi umumiy natija kartasi
export default function FinishCard({ correct, total, xp, onRetry, backTo = '/words', extra }) {
  const { t } = useT()
  const percent = Math.round((correct / total) * 100)
  return (
    <Card className="flex flex-col items-center gap-4 py-8 text-center">
      <ScoreRing percent={percent} label={`${correct}/${total}`} />
      <div>
        <h2 className="text-xl font-bold">{percent >= 80 ? t("Zo'r! 🎉") : percent >= 50 ? t("Yaxshi! 💪") : t("Mashq qilishda davom eting 📚")}</h2>
        {xp > 0 && <p className="mt-1 font-semibold text-amber-500">+{xp} XP</p>}
        {extra}
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <Button onClick={onRetry}>
          <Icon name="refresh" className="h-4 w-4" /> {t("Yana bir bor")}
        </Button>
        <Button to={backTo} variant="secondary">
          {t("Boshqa rejim")}
        </Button>
      </div>
    </Card>
  )
}
