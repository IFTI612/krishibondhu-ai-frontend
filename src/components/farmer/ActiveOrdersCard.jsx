import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ClipboardList } from 'lucide-react'
import Card from '../Card'
import EmptyState from '../EmptyState'
import QueryBoundary from '../QueryBoundary'
import { StatusBadge } from '../Badge'
import { Skeleton } from '../Spinner'
import { fmtBDT, fmtNum, pick } from '../../lib/format'

const DONE = ['confirmed', 'rejected', 'refunded']

export default function ActiveOrdersCard({ query }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  return (
    <Card>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-900">{t('dashboard.activeOrders')}</h2>
        <Link to="/farmer/orders" className="inline-flex min-h-11 items-center text-sm font-semibold text-brand-700 hover:underline">{t('dashboard.viewAll')}</Link>
      </div>
      <QueryBoundary
        query={query}
        loading={<div className="space-y-3"><Skeleton className="h-16" /><Skeleton className="h-16" /></div>}
        isEmpty={(orders) => orders.filter((o) => !DONE.includes(o.status)).length === 0}
        empty={<EmptyState icon={ClipboardList} title={t('dashboard.noOrders')} description={t('dashboard.noOrdersDesc')} className="border-0 py-8" />}
      >
        {(orders) => (
          <ul className="divide-y divide-slate-100">
            {orders.filter((o) => !DONE.includes(o.status)).slice(0, 4).map((o) => (
              <li key={o.id}>
                <Link to="/farmer/orders" className="flex min-h-16 items-center gap-3 py-3 hover:bg-slate-50">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-2xl" aria-hidden>{o.emoji}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold text-slate-900">{pick({ name: o.productName, nameBn: o.productNameBn }, lang)}</span>
                    <span className="block truncate text-sm text-slate-500">{fmtNum(o.quantityKg, lang)} {t('units.kg')} · {pick(o.buyer, lang)}</span>
                  </span>
                  <span className="flex shrink-0 flex-col items-end gap-1">
                    <span className="font-bold text-slate-900">{fmtBDT(o.total, lang)}</span>
                    <StatusBadge status={o.status} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </QueryBoundary>
    </Card>
  )
}
