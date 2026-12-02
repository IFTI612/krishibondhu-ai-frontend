import { lazy, Suspense, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AlertTriangle, ArrowLeft, FileDown, Info, PackageCheck, PackageSearch, Route as RouteIcon } from 'lucide-react'
import Button from '../../components/Button'
import Card from '../../components/Card'
import Badge, { StatusBadge } from '../../components/Badge'
import EmptyState from '../../components/EmptyState'
import Modal from '../../components/Modal'
import QueryBoundary from '../../components/QueryBoundary'
import { Skeleton } from '../../components/Spinner'
import StatusStepper from '../../components/StatusStepper'
import { useToast } from '../../components/Toast'
import Timeline from '../../components/tracking/Timeline'
import DisputeModal from '../../components/tracking/DisputeModal'
import MessageButton from '../../components/chat/MessageButton'
import useTrip from '../../hooks/useTrip'
import { getOrder, updateOrderStatus } from '../../api/orders'
import { downloadContract } from '../../lib/contract'
import { etaMinutes, roadKm } from '../../lib/geo'
import { fmtBDT, fmtNum, pick } from '../../lib/format'
import { cn } from '../../lib/cn'

// Leaflet is loaded only on this page.
const TrackingMap = lazy(() => import('../../components/tracking/TrackingMap'))

const HINT_TONE = { disputed: 'bg-red-50 text-red-800', refunded: 'bg-amber-50 text-amber-800', rejected: 'bg-red-50 text-red-800', confirmed: 'bg-brand-50 text-brand-900', delivered: 'bg-accent-50 text-accent-800' }

function Tracking({ order: o }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const toast = useToast()
  const queryClient = useQueryClient()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [disputeOpen, setDisputeOpen] = useState(false)
  const refresh = () => ['order', 'orders', 'adminStats'].forEach((k) => queryClient.invalidateQueries({ queryKey: [k] }))

  const arrive = useMutation({ mutationFn: () => updateOrderStatus(o.id, 'delivered'), onSuccess: refresh })
  const confirm = useMutation({
    mutationFn: () => updateOrderStatus(o.id, 'confirmed'),
    onSuccess: () => { refresh(); setConfirmOpen(false); toast.success(t('tracking.confirmedToast')) },
    onError: () => toast.error(t('common.errorTitle')),
  })
  const { progress } = useTrip(o, () => arrive.mutate())

  const { origin, destination } = o.route
  const eta = etaMinutes(origin, destination, progress)
  const etaText = eta >= 60 ? t('tracking.hm', { h: fmtNum(Math.floor(eta / 60), lang), m: fmtNum(eta % 60, lang) }) : t('tracking.min', { m: fmtNum(eta, lang) })
  const canDispute = ['shipped', 'delivered'].includes(o.status) && !o.disputeId
  const finished = ['confirmed', 'refunded', 'rejected', 'disputed'].includes(o.status)

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <Card><StatusStepper status={o.status} /></Card>
        <p className={cn('flex items-start gap-2 rounded-xl px-4 py-3 text-sm font-medium', HINT_TONE[o.status] ?? 'bg-sky-50 text-sky-900')} role="status">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />{t(`tracking.hint.${o.status}`)}
        </p>
        <Card className="space-y-4">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900"><RouteIcon className="h-5 w-5 text-brand-700" aria-hidden />{t('tracking.route')}</h2>
          <Suspense fallback={<Skeleton className="h-96" />}>
            <TrackingMap order={o} progress={progress} showVehicle={Boolean(o.vehicle)} />
          </Suspense>
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
            <span>{t(`districts.${origin.name}`, origin.name)} → {destination.name} · {t('tracking.distance', { km: fmtNum(roadKm(origin, destination), lang) })}</span>
            {o.status === 'shipped' ? <Badge variant="blue">{t('tracking.eta', { time: etaText })}</Badge> : !o.vehicle && <span>{t('tracking.noVehicle')}</span>}
          </div>
        </Card>
      </div>

      <div className="space-y-6">
        <Card className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900">{t('tracking.details')}</h2>
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-3xl" aria-hidden>{o.emoji}</span>
            <div className="min-w-0">
              <p className="truncate font-bold text-slate-900">{pick({ name: o.productName, nameBn: o.productNameBn }, lang)}</p>
              <p className="text-sm text-slate-500">{t('orders.qtyAt', { qty: fmtNum(o.quantityKg, lang), price: fmtBDT(o.pricePerKg, lang) })}</p>
            </div>
          </div>
          <dl className="space-y-2 border-t border-slate-100 pt-3 text-sm">
            <div className="flex justify-between gap-3"><dt className="text-slate-500">{t('contract.total')}</dt><dd className="font-extrabold text-slate-900">{fmtBDT(o.total, lang)}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-slate-500">{t('tracking.payment')}</dt><dd className="font-semibold">{o.paymentMethod ? t(`pay.methods.${o.paymentMethod}`) : '-'} · {t(`escrow.${o.escrow}`)}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-slate-500">{t('orders.farmer')}</dt><dd className="font-semibold">{pick(o.farmer, lang)}</dd></div>
            <div><dt className="text-slate-500">{t('tracking.deliveryTo')}</dt><dd className="font-semibold">{o.address}</dd></div>
          </dl>
        </Card>

        <Card className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900">{t('tracking.actions')}</h2>
          {!finished && (
            <>
              <Button size="lg" icon={PackageCheck} disabled={o.status !== 'delivered'} onClick={() => setConfirmOpen(true)} className="w-full">{t('tracking.confirmDelivery')}</Button>
              {o.status !== 'delivered' && <p className="text-xs text-slate-500">{t('tracking.unlock')}</p>}
              {o.status === 'shipped' && <Button variant="ghost" size="sm" loading={arrive.isPending} onClick={() => arrive.mutate()} className="w-full">{t('tracking.skip')}</Button>}
            </>
          )}
          <MessageButton otherId={o.farmerId} orderId={o.id} className="w-full">{t('chat.messageFarmer')}</MessageButton>
          <Button variant="outline" icon={AlertTriangle} disabled={!canDispute} onClick={() => setDisputeOpen(true)} className="w-full">{t('tracking.raiseDispute')}</Button>
          <Button variant="outline" icon={FileDown} onClick={() => { downloadContract(o, t, lang); toast.success(t('tracking.contractSaved')) }} className="w-full">{t('tracking.downloadContract')}</Button>
        </Card>

        <Card className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900">{t('tracking.timeline')}</h2>
          <Timeline timeline={o.timeline} />
        </Card>
      </div>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title={t('tracking.confirmTitle')}
        footer={<><Button variant="outline" onClick={() => setConfirmOpen(false)}>{t('common.cancel')}</Button><Button icon={PackageCheck} loading={confirm.isPending} onClick={() => confirm.mutate()}>{t('tracking.confirmDelivery')}</Button></>}
      >
        <p className="text-slate-600">{t('tracking.confirmDesc')}</p>
      </Modal>
      <DisputeModal open={disputeOpen} orderId={o.id} onClose={() => setDisputeOpen(false)} />
    </div>
  )
}

export default function OrderTracking() {
  const { t } = useTranslation()
  const { id } = useParams()
  const query = useQuery({ queryKey: ['order', id], queryFn: () => getOrder(id) })
  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center gap-3">
        <Link to="/business/orders" aria-label={t('tracking.back')} className="flex h-11 w-11 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100"><ArrowLeft className="h-5 w-5 rtl:rotate-180" aria-hidden /></Link>
        <h1 className="text-2xl font-extrabold text-brand-900 sm:text-3xl">{t('tracking.title', { id: id.toUpperCase() })}</h1>
        {query.data && <StatusBadge status={query.data.status} />}
      </header>
      {query.isError ? (
        <EmptyState icon={PackageSearch} title={t('tracking.notFound')} action={<Button to="/business/orders">{t('tracking.back')}</Button>} />
      ) : (
        <QueryBoundary query={query} loading={<div className="grid gap-6 lg:grid-cols-3"><Skeleton className="h-[34rem] lg:col-span-2" /><Skeleton className="h-[34rem]" /></div>}>
          {(order) => <Tracking key={order.id} order={order} />}
        </QueryBoundary>
      )}
    </div>
  )
}
