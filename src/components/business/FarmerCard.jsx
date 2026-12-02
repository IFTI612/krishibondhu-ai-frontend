import { useTranslation } from 'react-i18next'
import { BadgeCheck, MapPin, ShieldQuestion } from 'lucide-react'
import Card from '../Card'
import Badge from '../Badge'
import ConfidenceBar from '../disease/ConfidenceBar'
import { fmtNum, pick } from '../../lib/format'

export function VerifiedBadge({ verified }) {
  const { t } = useTranslation()
  return verified
    ? <Badge variant="green" icon={BadgeCheck}>{t('detail.verified')}</Badge>
    : <Badge variant="neutral" icon={ShieldQuestion}>{t('detail.unverified')}</Badge>
}

// children: actions under the card, such as the "Message farmer" button.
export default function FarmerCard({ farmer, children }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  return (
    <Card className="space-y-4">
      <h2 className="font-bold text-slate-900">{t('detail.farmer')}</h2>
      <div className="flex items-center gap-3">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-brand-50 text-3xl" aria-hidden>{farmer.avatar}</span>
        <div className="min-w-0">
          <p className="truncate text-lg font-bold text-slate-900">{pick(farmer, lang)}</p>
          <p className="flex items-center gap-1 text-sm text-slate-500"><MapPin className="h-4 w-4" aria-hidden />{t(`districts.${farmer.district}`)}</p>
        </div>
      </div>
      <VerifiedBadge verified={farmer.verified} />
      <div>
        <div className="mb-1.5 flex items-center justify-between text-sm">
          <span className="text-slate-600">{t('detail.trust')}</span>
          <span className="font-bold text-slate-900">{fmtNum(farmer.trustScore, lang)}/{fmtNum(100, lang)}</span>
        </div>
        <ConfidenceBar value={farmer.trustScore} />
      </div>
      {children}
    </Card>
  )
}
