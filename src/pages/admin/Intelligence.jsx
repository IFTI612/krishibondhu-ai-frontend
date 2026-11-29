import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import { Lightbulb, PackageMinus, PackagePlus } from 'lucide-react'
import Card from '../../components/Card'
import { AIBadge } from '../../components/Badge'
import QueryBoundary from '../../components/QueryBoundary'
import { Skeleton } from '../../components/Spinner'
import SupplyDemandChart from '../../components/charts/SupplyDemandChart'
import RegionalPriceTable from '../../components/admin/RegionalPriceTable'
import { getMarketIntelligence } from '../../api/admin'
import { fmtNum } from '../../lib/format'

export default function Intelligence() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const query = useQuery({ queryKey: ['intelligence'], queryFn: getMarketIntelligence })

  return (
    <div className="space-y-6">
      <header>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-extrabold text-brand-900 sm:text-3xl">{t('intel.title')}</h1>
          <AIBadge />
        </div>
        <p className="mt-1 text-slate-600">{t('intel.sub')}</p>
      </header>

      <QueryBoundary query={query} loading={<div className="space-y-4"><div className="grid gap-4 md:grid-cols-2">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-28" />)}</div><Skeleton className="h-80" /></div>}>
        {(m) => (
          <>
            <section aria-labelledby="insights" className="space-y-3">
              <h2 id="insights" className="flex items-center gap-2 text-lg font-bold text-slate-900"><Lightbulb className="h-5 w-5 text-accent-600" aria-hidden />{t('intel.insights')}</h2>
              {m.insights.length === 0 ? (
                <Card className="text-sm text-slate-500">{t('intel.noInsights')}</Card>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {m.insights.map((i) => {
                    const over = i.key === 'oversupply'
                    const Icon = over ? PackagePlus : PackageMinus
                    return (
                      <Card key={i.id} className={over ? 'border-accent-400/60 bg-accent-50' : 'border-sky-300/60 bg-sky-50'}>
                        <div className="flex items-start gap-3">
                          <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${over ? 'bg-accent-100 text-accent-700' : 'bg-sky-100 text-sky-700'}`}><Icon className="h-5 w-5" aria-hidden /></span>
                          <div className="space-y-1">
                            <p className="font-semibold text-slate-900">{t(`intel.${i.key}`, { crop: t(`crops.${i.crop}`), district: t(`districts.${i.district}`), pct: fmtNum(i.pct, lang) })}</p>
                            <p className="text-sm text-slate-600">{t(`intel.${i.key}Action`)}</p>
                          </div>
                        </div>
                      </Card>
                    )
                  })}
                </div>
              )}
            </section>

            <Card className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900">{t('intel.supplyDemand')}</h2>
              <SupplyDemandChart data={m.supplyDemand} />
            </Card>

            <section aria-labelledby="regional" className="space-y-3">
              <h2 id="regional" className="text-lg font-bold text-slate-900">{t('intel.regional')}</h2>
              <RegionalPriceTable rows={m.regional} />
            </section>
          </>
        )}
      </QueryBoundary>
    </div>
  )
}
