import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { CalendarClock, Coins, TrendingDown, TrendingUp } from 'lucide-react'
import Card from '../../components/Card'
import { AIBadge } from '../../components/Badge'
import StatCard from '../../components/StatCard'
import QueryBoundary, { combineQueries } from '../../components/QueryBoundary'
import { Skeleton } from '../../components/Spinner'
import PriceChart from '../../components/prices/PriceChart'
import DistrictPriceTable from '../../components/prices/DistrictPriceTable'
import { getForecast, getPrices, PRICE_CROPS } from '../../api/prices'
import { fmtBDT, fmtDate, fmtNum } from '../../lib/format'
import { cn } from '../../lib/cn'

export default function Prices() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const [crop, setCrop] = useState('potato')
  const prices = useQuery({ queryKey: ['prices', crop], queryFn: () => getPrices(crop), placeholderData: keepPreviousData })
  const forecast = useQuery({ queryKey: ['forecast', crop], queryFn: () => getForecast(crop), placeholderData: keepPreviousData })

  return (
    <div className="space-y-6">
      <header>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-extrabold text-brand-900 sm:text-3xl">{t('prices.title')}</h1>
          <AIBadge />
        </div>
        <p className="mt-1 text-slate-600">{t('prices.subtitle')}</p>
      </header>

      <div role="group" aria-label={t('prices.crop')} className="flex flex-wrap gap-2">
        {PRICE_CROPS.map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={crop === c}
            onClick={() => setCrop(c)}
            className={cn('min-h-11 rounded-full border px-5 text-sm font-semibold transition', crop === c ? 'border-brand-700 bg-brand-700 text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50')}
          >
            {t(`crops.${c}`)}
          </button>
        ))}
      </div>

      <QueryBoundary
        query={combineQueries(prices, forecast)}
        loading={<div className="space-y-4"><div className="grid gap-4 md:grid-cols-3"><Skeleton className="h-28" /><Skeleton className="h-28" /><Skeleton className="h-28" /></div><Skeleton className="h-96" /></div>}
      >
        {([p, f]) => (
          <>
            <div className="grid gap-4 md:grid-cols-3">
              <StatCard icon={Coins} label={t('prices.today')} value={fmtBDT(p.today, lang)} hint={t('prices.perKg')} />
              <StatCard
                icon={p.changePct >= 0 ? TrendingUp : TrendingDown}
                tone={p.changePct >= 0 ? 'green' : 'amber'}
                label={t('prices.weekLabel')}
                value={`${p.changePct > 0 ? '+' : ''}${fmtNum(p.changePct, lang, { maximumFractionDigits: 1 })}%`}
                hint={t('prices.vsLastWeek')}
              />
              <Card className={cn('flex items-start gap-3', p.bestTime.action === 'hold' ? 'border-ai-500/40 bg-violet-50' : 'border-accent-400/60 bg-accent-50')}>
                <CalendarClock className="mt-0.5 h-6 w-6 shrink-0 text-ai-700" aria-hidden />
                <div className="space-y-1">
                  <p className="flex items-center gap-2 font-bold text-slate-900">{t('prices.bestTitle')} <AIBadge /></p>
                  <p className="text-sm text-slate-700">
                    {p.bestTime.action === 'hold'
                      ? t('prices.hold', { date: fmtDate(p.bestTime.peakDate, lang), price: fmtBDT(p.bestTime.peakPrice, lang) })
                      : t('prices.sellNow')}
                  </p>
                  <p className="text-xs text-slate-500">{t('prices.confidence', { pct: fmtNum(f.confidence, lang) })}</p>
                </div>
              </Card>
            </div>

            <Card>
              <h2 className="mb-4 text-lg font-bold text-slate-900">{t('prices.chartTitle')} · {t(`crops.${crop}`)}</h2>
              <PriceChart history={p.history} forecast={f.points} />
            </Card>

            <section aria-labelledby="by-district">
              <h2 id="by-district" className="mb-3 text-lg font-bold text-slate-900">{t('prices.byDistrict')}</h2>
              <DistrictPriceTable rows={p.byDistrict} today={p.today} />
            </section>
          </>
        )}
      </QueryBoundary>
    </div>
  )
}
