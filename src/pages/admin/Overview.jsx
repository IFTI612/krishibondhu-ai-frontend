import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import { Activity, Banknote, ClipboardList, Landmark, Package, Users } from 'lucide-react'
import Card from '../../components/Card'
import EmptyState from '../../components/EmptyState'
import QueryBoundary from '../../components/QueryBoundary'
import StatCard from '../../components/StatCard'
import { StatusBadge } from '../../components/Badge'
import { Skeleton } from '../../components/Spinner'
import OrdersChart from '../../components/charts/OrdersChart'
import HBarChart from '../../components/charts/HBarChart'
import { getAdminStats } from '../../api/admin'
import { fmtBDT, fmtDateTime, fmtNum, pick } from '../../lib/format'

export default function Overview() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const query = useQuery({ queryKey: ['adminStats'], queryFn: getAdminStats })

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold text-brand-900 sm:text-3xl">{t('admin.overviewTitle')}</h1>
        <p className="mt-1 text-slate-600">{t('admin.overviewSub')}</p>
      </header>

      <QueryBoundary
        query={query}
        loading={<div className="space-y-4"><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">{[0, 1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-28" />)}</div><Skeleton className="h-72" /></div>}
      >
        {(s) => (
          <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
              <StatCard icon={Users} label={t('admin.totalUsers')} value={fmtNum(s.totalUsers, lang)} hint={t('admin.usersHint', { f: fmtNum(s.farmers, lang), b: fmtNum(s.businesses, lang) })} />
              <StatCard icon={Package} tone="blue" label={t('admin.listings')} value={fmtNum(s.activeListings, lang)} />
              <StatCard icon={ClipboardList} tone="amber" label={t('admin.orders')} value={fmtNum(s.totalOrders, lang)} />
              <StatCard icon={Banknote} label={t('admin.gmv')} value={fmtBDT(s.gmv, lang)} />
              <StatCard icon={Landmark} tone="violet" label={t('admin.revenue')} value={fmtBDT(s.platformRevenue, lang)} hint={t('admin.commission', { pct: fmtNum(s.commissionRate * 100, lang) })} />
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <Card className="space-y-3">
                <h2 className="text-lg font-bold text-slate-900">{t('admin.ordersOverTime')}</h2>
                <OrdersChart data={s.ordersOverTime} />
              </Card>
              <Card className="space-y-3">
                <h2 className="text-lg font-bold text-slate-900">{t('admin.topCrops')}</h2>
                <HBarChart data={s.topCrops.map((c) => ({ label: pick(c, lang), value: c.total }))} valueLabel={t('admin.sales')} />
              </Card>
            </div>

            <Card className="space-y-4">
              <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900"><Activity className="h-5 w-5 text-brand-700" aria-hidden />{t('admin.activity')}</h2>
              {s.recentActivity.length === 0 ? (
                <EmptyState title={t('admin.noActivity')} className="border-0 py-6" />
              ) : (
                <ul className="divide-y divide-slate-100">
                  {s.recentActivity.map((a) => (
                    <li key={`${a.orderId}-${a.status}-${a.timestamp}`} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-3">
                      <StatusBadge status={a.status} />
                      <span className="min-w-0 flex-1 text-sm text-slate-700">
                        <span className="font-semibold text-slate-900">{pick({ name: a.productName, nameBn: a.productNameBn }, lang)}</span>
                        {' · '}{t('admin.orderLabel', { id: a.orderId.toUpperCase() })}
                        {a.buyer && a.farmer && <span className="text-slate-500"> · {pick(a.farmer, lang)} → {pick(a.buyer, lang)}</span>}
                      </span>
                      <time className="text-xs text-slate-500" dateTime={a.timestamp}>{fmtDateTime(a.timestamp, lang)}</time>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </>
        )}
      </QueryBoundary>
    </div>
  )
}
