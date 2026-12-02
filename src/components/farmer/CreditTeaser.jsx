import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowRight } from 'lucide-react'
import Card from '../Card'
import QueryBoundary from '../QueryBoundary'
import { Skeleton } from '../Spinner'
import { BandBadge } from '../credit/ScoreGauge'
import { fmtBDT, fmtNum } from '../../lib/format'

// Compact KrishiScore card for the farmer dashboard.
export default function CreditTeaser({ query }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  return (
    <Card>
      <QueryBoundary query={query} loading={<Skeleton className="h-28" />}>
        {(s) => (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-bold text-slate-900">{t('credit.title')}</h2>
              <BandBadge band={s.band} />
            </div>
            <p className="text-3xl font-extrabold text-slate-900">{fmtNum(s.total, lang)}<span className="text-sm font-medium text-slate-400"> {t('credit.outOf', { max: fmtNum(s.max, lang) })}</span></p>
            <p className="text-sm text-slate-600">{s.limit > 0 ? `${t('credit.limit')}: ${fmtBDT(s.limit, lang)}` : t('credit.limitNone')}</p>
            <Link to="/farmer/credit" className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-brand-700 hover:underline">{t('credit.apply')} <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden /></Link>
          </div>
        )}
      </QueryBoundary>
    </Card>
  )
}
