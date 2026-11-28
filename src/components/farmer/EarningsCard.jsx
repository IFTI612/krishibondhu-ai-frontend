import { useTranslation } from 'react-i18next'
import { Wallet } from 'lucide-react'
import Card from '../Card'
import QueryBoundary from '../QueryBoundary'
import { Skeleton } from '../Spinner'
import { fmtBDT } from '../../lib/format'

export default function EarningsCard({ query }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  return (
    <Card className="h-full !border-brand-800 !bg-brand-800 text-white">
      <QueryBoundary query={query} loading={<Skeleton className="h-40 bg-brand-700/60" />}>
        {(orders) => {
          const earned = orders.filter((o) => o.escrow === 'released').reduce((s, o) => s + o.total, 0)
          const pending = orders.filter((o) => o.escrow === 'held').reduce((s, o) => s + o.total, 0)
          return (
            <div className="flex h-full flex-col gap-4">
              <p className="flex items-center gap-2 text-sm font-medium text-brand-100"><Wallet className="h-4 w-4" aria-hidden />{t('dashboard.earnings')}</p>
              <div>
                <p className="text-sm text-brand-100">{t('dashboard.earned')}</p>
                <p className="text-3xl font-extrabold">{fmtBDT(earned, lang)}</p>
              </div>
              <div className="mt-auto rounded-xl bg-white/10 px-3 py-2">
                <p className="text-xs text-brand-100">{t('dashboard.pending')}</p>
                <p className="text-lg font-bold">{fmtBDT(pending, lang)}</p>
              </div>
            </div>
          )
        }}
      </QueryBoundary>
    </Card>
  )
}
