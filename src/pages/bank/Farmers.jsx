import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import { Eye, Search, Users } from 'lucide-react'
import Button from '../../components/Button'
import Card from '../../components/Card'
import Drawer from '../../components/Drawer'
import EmptyState from '../../components/EmptyState'
import { inputCls } from '../../components/Field'
import QueryBoundary from '../../components/QueryBoundary'
import { Skeleton } from '../../components/Spinner'
import { BandBadge } from '../../components/credit/ScoreGauge'
import ScoreReport from '../../components/credit/ScoreReport'
import { BANDS, getScoredFarmers } from '../../api/credit'
import { fmtBDT, fmtNum, pick } from '../../lib/format'
import { cn } from '../../lib/cn'

export default function Farmers() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const [q, setQ] = useState('')
  const [band, setBand] = useState('')
  const [openId, setOpenId] = useState(null)
  const query = useQuery({ queryKey: ['scoredFarmers'], queryFn: getScoredFarmers })

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return (query.data ?? []).filter((s) => (!band || s.band === band) && (!needle || [s.farmer.name, s.farmer.nameBn, s.farmer.district, t(`districts.${s.farmer.district}`)].some((x) => x.toLowerCase().includes(needle))))
  }, [query.data, q, band, t])
  const selected = query.data?.find((s) => s.farmerId === openId)

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold text-brand-900 sm:text-3xl">{t('bank.farmersTitle')}</h1>
        <p className="mt-1 text-slate-600">{t('bank.farmersSub')}</p>
      </header>

      <Card className="flex flex-col gap-3 md:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" aria-hidden />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('bank.search')} aria-label={t('bank.search')} className={cn(inputCls, 'ps-10')} />
        </div>
        <select aria-label={t('credit.bandsTitle')} value={band} onChange={(e) => setBand(e.target.value)} className={cn(inputCls, 'md:w-52')}>
          <option value="">{t('bank.allBands')}</option>
          {BANDS.map((b) => <option key={b.key} value={b.key}>{t(`credit.bands.${b.key}`)}</option>)}
        </select>
      </Card>

      <QueryBoundary query={query} loading={<Skeleton className="h-72" />} isEmpty={() => filtered.length === 0} empty={<EmptyState icon={Users} title={t('bank.noFarmers')} description={t('bank.noFarmersDesc')} />}>
        {() => (
          <>
            <p className="text-sm font-medium text-slate-600" aria-live="polite">{t('bank.count', { count: filtered.length, n: fmtNum(filtered.length, lang) })}</p>
            <Card padding="p-0" className="overflow-hidden">
              <div className="relative overflow-x-auto">
                <table className="w-full min-w-[46rem] text-sm">
                  <caption className="sr-only">{t('bank.farmersTitle')}</caption>
                  <thead className="bg-slate-50 text-slate-500">
                    <tr>{['colFarmer', 'colScore', 'colLimit', 'colOrders', 'colSales'].map((c) => <th key={c} scope="col" className="px-4 py-3 text-start font-medium">{t(`bank.${c}`)}</th>)}<th scope="col" className="px-4 py-3"><span className="sr-only">{t('bank.viewReport')}</span></th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filtered.map((s) => (
                      <tr key={s.farmerId} className="cursor-pointer hover:bg-slate-50" onClick={() => setOpenId(s.farmerId)}>
                        <th scope="row" className="px-4 py-3 text-start">
                          <span className="flex items-center gap-3">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xl" aria-hidden>{s.farmer.avatar}</span>
                            <span><span className="block font-semibold text-slate-900">{pick(s.farmer, lang)}</span><span className="block text-xs font-normal text-slate-500">{t(`districts.${s.farmer.district}`)}</span></span>
                          </span>
                        </th>
                        <td className="px-4 py-3"><span className="flex items-center gap-2"><span className="text-base font-extrabold text-slate-900">{fmtNum(s.total, lang)}</span><BandBadge band={s.band} /></span></td>
                        <td className="px-4 py-3 font-semibold">{s.limit > 0 ? fmtBDT(s.limit, lang) : t('credit.limitNone')}</td>
                        <td className="px-4 py-3">{fmtNum(s.facts.completed, lang)}</td>
                        <td className="px-4 py-3">{fmtBDT(s.facts.gmv, lang)}</td>
                        <td className="px-4 py-3 text-end"><Button size="sm" variant="outline" icon={Eye} onClick={(e) => { e.stopPropagation(); setOpenId(s.farmerId) }}>{t('bank.viewReport')}</Button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </>
        )}
      </QueryBoundary>

      <Drawer open={Boolean(selected)} onClose={() => setOpenId(null)} title={t('bank.reportTitle')}>
        {selected && (
          <>
            <div className="flex items-center gap-3">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-3xl" aria-hidden>{selected.farmer.avatar}</span>
              <div><p className="text-lg font-bold text-slate-900">{pick(selected.farmer, lang)}</p><p className="text-sm text-slate-500">{t(`districts.${selected.farmer.district}`)}</p></div>
            </div>
            <ScoreReport score={selected} />
          </>
        )}
      </Drawer>
    </div>
  )
}
