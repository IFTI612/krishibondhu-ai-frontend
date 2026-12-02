import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import { AIBadge } from '../Badge'
import { Skeleton } from '../Spinner'
import { getMarketSnapshot } from '../../api/prices'
import { priceCheck } from '../../lib/chat'
import { fmtBDT, fmtNum } from '../../lib/format'
import { cn } from '../../lib/cn'

const TONE = {
  above: 'border-brand-200 bg-brand-50 text-brand-900',
  fair: 'border-brand-200 bg-brand-50 text-brand-900',
  low: 'border-accent-200 bg-accent-50 text-accent-900',
  tooLow: 'border-red-200 bg-red-50 text-red-800',
}
const EMOJI = { above: '✅', fair: '👍', low: '⚠️', tooLow: '⛔' }
const DETAIL = { above: 'chat.price.marketAbove', fair: 'chat.price.marketFair', low: 'chat.price.marketBelow', tooLow: 'chat.price.marketBelow' }

// Fair-price check beside every price offer: today's market price and where the AI forecast says it is heading,
// so a farmer can tell a fair offer from a low one without doing the sums.
export default function PriceCheck({ price, crop, className }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const query = useQuery({ queryKey: ['market', crop], queryFn: () => getMarketSnapshot(crop), staleTime: 300000, enabled: Boolean(crop) })
  if (query.isLoading) return <Skeleton className={cn('h-16', className)} />
  if (query.isError) return <p className={cn('text-xs text-slate-500', className)}>{t('chat.price.unavailable')}</p>
  const check = priceCheck(Number(price), query.data)
  if (!check) return null
  return (
    <div className={cn('rounded-xl border px-3 py-2 text-sm', TONE[check.verdict], className)}>
      <p className="font-bold"><span aria-hidden>{EMOJI[check.verdict]} </span>{t(`chat.price.${check.verdict}`)}</p>
      <p>{t(DETAIL[check.verdict], { today: fmtBDT(check.today, lang), pct: fmtNum(check.pct, lang) })}</p>
      <p className="mt-1 flex flex-wrap items-center gap-1.5 text-slate-700">
        <AIBadge />
        {t(`chat.price.trend.${check.trend}`, { price: fmtBDT(check.forecast, lang) })}
      </p>
    </div>
  )
}
