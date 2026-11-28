import { useTranslation } from 'react-i18next'
import { Camera, Lightbulb } from 'lucide-react'
import Button from '../Button'
import Card from '../Card'
import { fmtNum, pick } from '../../lib/format'

export default function LowConfidenceCard({ result, onReset }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  return (
    <Card className="space-y-4 border-accent-400 bg-accent-50">
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent-100 text-accent-700"><Camera className="h-6 w-6" aria-hidden /></span>
        <div>
          <h2 className="text-xl font-bold text-slate-900">{t('scan.lowTitle')}</h2>
          <p className="mt-1 text-sm text-slate-700">{t('scan.lowDesc')}</p>
        </div>
      </div>
      <p className="rounded-xl bg-white/70 px-3 py-2 text-sm text-slate-600">
        {t('scan.bestGuess')}: <span className="font-semibold">{pick(result.disease, lang)}</span> ({fmtNum(result.confidence, lang)}%)
      </p>
      <div>
        <h3 className="mb-2 flex items-center gap-2 font-bold text-slate-900"><Lightbulb className="h-4 w-4 text-accent-600" aria-hidden />{t('scan.tipsTitle')}</h3>
        <ul className="list-disc space-y-1 ps-5 text-sm text-slate-700">
          {['tip1', 'tip2', 'tip3'].map((k) => <li key={k}>{t(`scan.${k}`)}</li>)}
        </ul>
      </div>
      <Button onClick={onReset} icon={Camera} className="w-full">{t('scan.retake')}</Button>
    </Card>
  )
}
