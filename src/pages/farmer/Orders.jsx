import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, ChevronDown, ClipboardList, Truck, X } from 'lucide-react'
import Button from '../../components/Button'
import EmptyState from '../../components/EmptyState'
import QueryBoundary from '../../components/QueryBoundary'
import { Skeleton } from '../../components/Spinner'
import StatusStepper from '../../components/StatusStepper'
import Tabs from '../../components/Tabs'
import { useToast } from '../../components/Toast'
import OrderCard from '../../components/business/OrderCard'
import Timeline from '../../components/tracking/Timeline'
import MessageButton from '../../components/chat/MessageButton'
import { useAuthStore } from '../../store/useAuthStore'
import { getOrders, updateOrderStatus } from '../../api/orders'

const TAB_STATUSES = {
  requests: ['requested'],
  active: ['accepted', 'paid', 'shipped', 'delivered', 'disputed'],
  completed: ['confirmed', 'rejected', 'refunded'],
}
const WAITING = { accepted: 'fOrders.waitingPayment', shipped: 'fOrders.waitingDelivery', delivered: 'fOrders.waitingConfirm', disputed: 'fOrders.disputeOpen' }
const TOAST = { accepted: 'fOrders.acceptedToast', rejected: 'fOrders.rejectedToast', shipped: 'fOrders.shippedToast' }

export default function FarmerOrders() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const toast = useToast()
  const queryClient = useQueryClient()
  const user = useAuthStore((s) => s.user)
  const [tab, setTab] = useState('requests')
  const [open, setOpen] = useState(null)
  const query = useQuery({ queryKey: ['orders', 'farmer', user.id], queryFn: () => getOrders({ role: 'farmer' }) })

  const act = useMutation({
    mutationFn: ({ id, status }) => updateOrderStatus(id, status),
    onSuccess: (_, { status }) => {
      ;['orders', 'order', 'adminStats'].forEach((k) => queryClient.invalidateQueries({ queryKey: [k] }))
      toast.success(t(TOAST[status]))
    },
    onError: () => toast.error(t('common.errorTitle')),
  })
  const busy = (o, status) => act.isPending && act.variables?.id === o.id && act.variables?.status === status
  const run = (o, status) => act.mutate({ id: o.id, status })

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold text-brand-900 sm:text-3xl">{t('orders.title')}</h1>
        <p className="mt-1 text-slate-600">{t('orders.sub')}</p>
      </header>

      <QueryBoundary query={query} loading={<div className="space-y-4">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-36" />)}</div>}>
        {(orders) => {
          const inTab = (id) => orders.filter((o) => TAB_STATUSES[id].includes(o.status))
          const tabs = ['requests', 'active', 'completed'].map((id) => ({ id, label: t(`fOrders.${id}`), count: inTab(id).length, highlight: id === 'requests' }))
          const shown = inTab(tab)
          return (
            <>
              <Tabs tabs={tabs} value={tab} onChange={setTab} label={t('orders.title')} />
              <div id="tab-panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
                {shown.length === 0 ? (
                  <EmptyState icon={ClipboardList} title={t(`fOrders.empty${tab[0].toUpperCase()}${tab.slice(1)}`)} description={t('fOrders.emptyDesc')} />
                ) : (
                  <ul className="space-y-4">
                    {shown.map((o) => (
                      <li key={o.id}>
                        <OrderCard
                          order={o}
                          perspective="farmer"
                          actions={
                            <>
                              {o.status === 'requested' && (
                                <>
                                  <Button icon={Check} loading={busy(o, 'accepted')} onClick={() => run(o, 'accepted')}>{t('fOrders.accept')}</Button>
                                  <Button variant="outline" icon={X} loading={busy(o, 'rejected')} onClick={() => run(o, 'rejected')}>{t('fOrders.reject')}</Button>
                                </>
                              )}
                              {o.status === 'paid' && <Button icon={Truck} loading={busy(o, 'shipped')} onClick={() => run(o, 'shipped')}>{t('fOrders.markShipped')}</Button>}
                              {WAITING[o.status] && <p className="text-sm font-medium text-slate-600">{t(WAITING[o.status])}</p>}
                              <MessageButton otherId={o.buyerId} orderId={o.id}>{t('chat.messageBuyer')}</MessageButton>
                              <Button variant="ghost" icon={ChevronDown} aria-expanded={open === o.id} onClick={() => setOpen(open === o.id ? null : o.id)} className="ms-auto">
                                {open === o.id ? t('fOrders.hideTimeline') : t('fOrders.viewTimeline')}
                              </Button>
                            </>
                          }
                          footer={open === o.id && (
                            <div className="space-y-5 border-t border-slate-100 pt-4">
                              <StatusStepper status={o.status} />
                              <p className="text-sm text-slate-600"><span className="font-semibold">{t('tracking.deliveryTo')}:</span> {o.address}</p>
                              <Timeline timeline={o.timeline} />
                            </div>
                          )}
                        />
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          )
        }}
      </QueryBoundary>
    </div>
  )
}
