import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import { ClipboardList, Eye, Search } from 'lucide-react'
import Badge, { StatusBadge } from '../../components/Badge'
import Button from '../../components/Button'
import Card from '../../components/Card'
import Drawer from '../../components/Drawer'
import EmptyState from '../../components/EmptyState'
import { inputCls } from '../../components/Field'
import QueryBoundary from '../../components/QueryBoundary'
import { Skeleton } from '../../components/Spinner'
import StatusStepper from '../../components/StatusStepper'
import Timeline from '../../components/tracking/Timeline'
import { getOrders } from '../../api/orders'
import { fmtBDT, fmtDate, fmtNum, pick } from '../../lib/format'
import { cn } from '../../lib/cn'

const STATUSES = ['requested', 'accepted', 'paid', 'shipped', 'delivered', 'confirmed', 'disputed', 'refunded', 'rejected']
const ESCROW_VARIANT = { none: 'neutral', held: 'blue', released: 'green', refunded: 'amber' }

function OrderDetail({ o }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const name = pick({ name: o.productName, nameBn: o.productNameBn }, lang)
  return (
    <>
      <div className="flex items-center gap-3">
        <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-brand-50 text-3xl" aria-hidden>{o.emoji}</span>
        <div>
          <p className="text-lg font-bold text-slate-900">{name}</p>
          <p className="text-sm text-slate-500">{t('orders.qtyAt', { qty: fmtNum(o.quantityKg, lang), price: fmtBDT(o.pricePerKg, lang) })}</p>
        </div>
        <StatusBadge status={o.status} className="ms-auto" />
      </div>
      <StatusStepper status={o.status} />
      <dl className="space-y-3 rounded-xl bg-slate-50 p-4 text-sm">
        <div className="flex justify-between gap-3"><dt className="text-slate-500">{t('adminOrders.total')}</dt><dd className="text-lg font-extrabold">{fmtBDT(o.total, lang)}</dd></div>
        <div className="flex items-center justify-between gap-3"><dt className="text-slate-500">{t('adminOrders.payment')}</dt><dd className="flex items-center gap-2 font-semibold">{o.paymentMethod ? t(`pay.methods.${o.paymentMethod}`) : '-'}<Badge variant={ESCROW_VARIANT[o.escrow]}>{t(`escrow.${o.escrow}`)}</Badge></dd></div>
        <div className="flex justify-between gap-3"><dt className="text-slate-500">{t('adminOrders.farmer')}</dt><dd className="font-semibold">{pick(o.farmer, lang)} · {t(`districts.${o.farmer.district}`)}</dd></div>
        <div className="flex justify-between gap-3"><dt className="text-slate-500">{t('adminOrders.buyer')}</dt><dd className="font-semibold">{pick(o.buyer, lang)}</dd></div>
        <div><dt className="text-slate-500">{t('tracking.deliveryTo')}</dt><dd className="font-semibold">{o.address}</dd></div>
      </dl>
      {o.disputeId && <Button to="/admin/disputes" variant="outline" className="w-full">{t('adminOrders.viewDispute')}</Button>}
      <div>
        <h3 className="mb-3 font-bold text-slate-900">{t('tracking.timeline')}</h3>
        <Timeline timeline={o.timeline} />
      </div>
    </>
  )
}

export default function AdminOrders() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')
  const [openId, setOpenId] = useState(null)
  const query = useQuery({ queryKey: ['orders', 'admin'], queryFn: () => getOrders({ role: 'admin' }) })

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return (query.data ?? []).filter((o) => (!status || o.status === status) && (!needle || [o.id, o.productName, o.productNameBn].some((s) => s.toLowerCase().includes(needle))))
  }, [query.data, q, status])
  const selected = query.data?.find((o) => o.id === openId)

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold text-brand-900 sm:text-3xl">{t('adminOrders.title')}</h1>
        <p className="mt-1 text-slate-600">{t('adminOrders.sub')}</p>
      </header>

      <Card className="flex flex-col gap-3 md:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" aria-hidden />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('adminOrders.search')} aria-label={t('adminOrders.search')} className={cn(inputCls, 'ps-10')} />
        </div>
        <select aria-label={t('adminOrders.status')} value={status} onChange={(e) => setStatus(e.target.value)} className={cn(inputCls, 'md:w-52')}>
          <option value="">{t('adminOrders.allStatus')}</option>
          {STATUSES.map((s) => <option key={s} value={s}>{t(`status.${s}`)}</option>)}
        </select>
      </Card>

      <QueryBoundary query={query} loading={<Skeleton className="h-96" />} isEmpty={() => filtered.length === 0} empty={<EmptyState icon={ClipboardList} title={t('adminOrders.empty')} />}>
        {() => (
          <Card padding="p-0" className="overflow-hidden">
            <div className="relative overflow-x-auto">
              <table className="w-full min-w-[60rem] text-sm">
                <caption className="sr-only">{t('adminOrders.title')}</caption>
                <thead className="bg-slate-50 text-slate-500">
                  <tr>{['order', 'product', 'buyer', 'farmer', 'total', 'status', 'date'].map((c) => <th key={c} scope="col" className={cn('px-4 py-3 font-medium', c === 'total' ? 'text-end' : 'text-start')}>{t(`adminOrders.${c}`)}</th>)}<th scope="col" className="px-4 py-3"><span className="sr-only">{t('adminOrders.view')}</span></th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((o) => (
                    <tr key={o.id} className="cursor-pointer hover:bg-slate-50" onClick={() => setOpenId(o.id)}>
                      <th scope="row" className="px-4 py-3 text-start font-mono text-xs font-semibold text-slate-700">{o.id.toUpperCase()}</th>
                      <td className="px-4 py-3"><span aria-hidden>{o.emoji}</span> {pick({ name: o.productName, nameBn: o.productNameBn }, lang)}<span className="block text-xs text-slate-500">{fmtNum(o.quantityKg, lang)} {t('units.kg')}</span></td>
                      <td className="px-4 py-3">{pick(o.buyer, lang)}</td>
                      <td className="px-4 py-3">{pick(o.farmer, lang)}</td>
                      <td className="px-4 py-3 text-end font-bold">{fmtBDT(o.total, lang)}</td>
                      <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
                      <td className="px-4 py-3 whitespace-nowrap text-slate-600">{fmtDate(o.createdAt, lang)}</td>
                      <td className="px-4 py-3 text-end"><Button size="sm" variant="outline" icon={Eye} onClick={(e) => { e.stopPropagation(); setOpenId(o.id) }}>{t('adminOrders.view')}</Button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </QueryBoundary>

      <Drawer open={Boolean(selected)} onClose={() => setOpenId(null)} title={selected ? t('adminOrders.drawerTitle', { id: selected.id.toUpperCase() }) : ''}>
        {selected && <OrderDetail o={selected} />}
      </Drawer>
    </div>
  )
}
