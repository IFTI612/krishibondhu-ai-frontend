import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { Banknote, BarChart3, ClipboardList, ShieldCheck, Sparkles } from 'lucide-react'
import Button from '../../components/Button'
import Card from '../../components/Card'
import { AIBadge } from '../../components/Badge'
import EmptyState from '../../components/EmptyState'
import QueryBoundary, { combineQueries } from '../../components/QueryBoundary'
import StatCard from '../../components/StatCard'
import { Skeleton } from '../../components/Spinner'
import HBarChart from '../../components/charts/HBarChart'
import PriceChart from '../../components/prices/PriceChart'
import { useAuthStore } from '../../store/useAuthStore'
import { getOrders } from '../../api/orders'
import { getForecast, getPrices, PRICE_CROPS } from '../../api/prices'
import { fmtBDT, fmtNum, pick } from '../../lib/format'
import { cn } from '../../lib/cn'

function AiInsight({ crop, prices, forecast }) {
  const { t, i18n } = useTranslation()
  const last = forecast.points[forecast.points.length - 1]
  const change = ((last.price - prices.today) / prices.today) * 100
  const key = change >= 3 ? 'rising' : change <= -3 ? 'falling' : 'stable'
  return (
    <Card className="flex items-start gap-3 border-ai-500/40 bg-violet-50">
      <Sparkles className="mt-0.5 h-6 w-6 shrink-0 text-ai-700" aria-hidden />
      <div className="space-y-1">
        <p className="flex items-center gap-2 font-bold text-slate-900">{t('bInsights.aiTitle')} <AIBadge /></p>
        <p className="text-sm text-slate-700">{t(`bInsights.${key}`, { crop: t(`crops.${crop}`), pct: fmtNum(Math.abs(Math.round(change * 10) / 10), i18n.language, { maximumFractionDigits: 1 }) })}</p>
      </div>
    </Card>
  )
}

export default function Insights() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const user = useAuthStore((s) => s.user)
  const [crop, setCrop] = useState('potato')
  const orders = useQuery({ queryKey: ['orders', 'business', user.id], queryFn: () => getOrders({ role: 'business' }) })
  const prices = useQuery({ queryKey: ['prices', crop], queryFn: () => getPrices(crop), placeholderData: keepPreviousData })
  const forecast = useQuery({ queryKey: ['forecast', crop], queryFn: () => getForecast(crop), placeholderData: keepPreviousData })

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold text-brand-900 sm:text-3xl">{t('bInsights.title')}</h1>
        <p className="mt-1 text-slate-600">{t('bInsights.sub')}</p>
      </header>

      <QueryBoundary
        query={orders}
        loading={<div className="space-y-4"><div className="grid gap-4 md:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-28" />)}</div><Skeleton className="h-64" /></div>}
        isEmpty={(list) => list.filter((o) => ['held', 'released'].includes(o.escrow)).length === 0}
        empty={<EmptyState icon={BarChart3} title={t('bInsights.noSpend')} description={t('bInsights.noSpendDesc')} action={<Button to="/business">{t('orders.browse')}</Button>} />}
      >
        {(list) => {
          const paid = list.filter((o) => ['held', 'released'].includes(o.escrow))
          const spend = paid.reduce((s, o) => s + o.total, 0)
          const held = paid.filter((o) => o.escrow === 'held').reduce((s, o) => s + o.total, 0)
          const byCrop = {}
          paid.forEach((o) => { byCrop[o.crop] ??= { name: o.productName, nameBn: o.productNameBn, value: 0 }; byCrop[o.crop].value += o.total })
          const bars = Object.values(byCrop).sort((a, b) => b.value - a.value).map((c) => ({ label: pick(c, lang), value: c.value }))
          return (
            <>
              <div className="grid gap-4 md:grid-cols-3">
                <StatCard icon={Banknote} label={t('bInsights.totalSpend')} value={fmtBDT(spend, lang)} />
                <StatCard icon={ClipboardList} tone="amber" label={t('bInsights.ordersPlaced')} value={fmtNum(paid.length, lang)} />
                <StatCard icon={ShieldCheck} tone="blue" label={t('bInsights.inEscrow')} value={fmtBDT(held, lang)} />
              </div>
              <Card className="space-y-3">
                <h2 className="text-lg font-bold text-slate-900">{t('bInsights.spendTitle')}</h2>
                <HBarChart data={bars} valueLabel={t('bInsights.spend')} />
              </Card>
            </>
          )
        }}
      </QueryBoundary>

      <section aria-labelledby="trend" className="space-y-4">
        <h2 id="trend" className="text-lg font-bold text-slate-900">{t('bInsights.priceTrend')}</h2>
        <div role="group" aria-label={t('bInsights.crop')} className="flex flex-wrap gap-2">
          {PRICE_CROPS.map((c) => (
            <button key={c} type="button" aria-pressed={crop === c} onClick={() => setCrop(c)} className={cn('min-h-11 rounded-full border px-5 text-sm font-semibold transition', crop === c ? 'border-brand-700 bg-brand-700 text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50')}>{t(`crops.${c}`)}</button>
          ))}
        </div>
        <QueryBoundary query={combineQueries(prices, forecast)} loading={<Skeleton className="h-96" />}>
          {([p, f]) => (
            <>
              <AiInsight crop={crop} prices={p} forecast={f} />
              <Card><PriceChart history={p.history} forecast={f.points} /></Card>
            </>
          )}
        </QueryBoundary>
      </section>
    </div>
  )
}
