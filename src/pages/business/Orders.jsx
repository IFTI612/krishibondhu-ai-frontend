import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ClipboardList, CreditCard, MapPinned } from 'lucide-react'
import Button from '../../components/Button'
import EmptyState from '../../components/EmptyState'
import QueryBoundary from '../../components/QueryBoundary'
import { Skeleton } from '../../components/Spinner'
import { useToast } from '../../components/Toast'
import OrderCard from '../../components/business/OrderCard'
import PaymentModal from '../../components/business/PaymentModal'
import MessageButton from '../../components/chat/MessageButton'
import { useAuthStore } from '../../store/useAuthStore'
import { delay } from '../../api/client'
import { getOrders, updateOrderStatus } from '../../api/orders'
import { fmtNum } from '../../lib/format'
import { cn } from '../../lib/cn'

const FILTERS = ['all', 'requested', 'accepted', 'paid', 'shipped', 'delivered', 'confirmed', 'disputed']

export default function Orders() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const toast = useToast()
  const queryClient = useQueryClient()
  const user = useAuthStore((s) => s.user)
  const [filter, setFilter] = useState('all')
  const [paying, setPaying] = useState(null)
  const [method, setMethod] = useState('bKash')
  const query = useQuery({ queryKey: ['orders', 'business', user.id], queryFn: () => getOrders({ role: 'business' }) })

  const pay = useMutation({
    mutationFn: async (order) => (await Promise.all([updateOrderStatus(order.id, 'paid', { paymentMethod: method }), delay(2400)]))[0],
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] })
      setPaying(null)
      toast.success(t('pay.done'))
    },
  })

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold text-brand-900 sm:text-3xl">{t('orders.title')}</h1>
        <p className="mt-1 text-slate-600">{t('orders.sub')}</p>
      </header>

      <QueryBoundary
        query={query}
        loading={<div className="space-y-4">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-32" />)}</div>}
        isEmpty={(list) => list.length === 0}
        empty={<EmptyState icon={ClipboardList} title={t('orders.empty')} description={t('orders.emptyDesc')} action={<Button to="/business">{t('orders.browse')}</Button>} />}
      >
        {(orders) => {
          const shown = filter === 'all' ? orders : orders.filter((o) => o.status === filter)
          return (
            <>
              <div role="group" aria-label={t('orders.title')} className="flex flex-wrap gap-2">
                {FILTERS.map((f) => {
                  const count = f === 'all' ? orders.length : orders.filter((o) => o.status === f).length
                  return (
                    <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)} className={cn('min-h-11 rounded-full border px-4 text-sm font-semibold transition', filter === f ? 'border-brand-700 bg-brand-700 text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50')}>
                      {f === 'all' ? t('orders.filterAll') : t(`status.${f}`)} <span className="opacity-70">({fmtNum(count, lang)})</span>
                    </button>
                  )
                })}
              </div>
              {shown.length === 0 ? (
                <EmptyState icon={ClipboardList} title={t('orders.emptyFilter')} />
              ) : (
                <ul className="space-y-4">
                  {shown.map((o) => (
                    <li key={o.id}>
                      <OrderCard
                        order={o}
                        to={`/business/orders/${o.id}`}
                        actions={
                          <>
                            {o.status === 'accepted' && <Button icon={CreditCard} onClick={() => { pay.reset(); setPaying(o) }}>{t('orders.payNow')}</Button>}
                            {!['requested', 'rejected'].includes(o.status) && <Button to={`/business/orders/${o.id}`} variant="outline" icon={MapPinned}>{t('orders.track')}</Button>}
                            <MessageButton otherId={o.farmerId} orderId={o.id}>{t('chat.messageFarmer')}</MessageButton>
                          </>
                        }
                      />
                    </li>
                  ))}
                </ul>
              )}
            </>
          )
        }}
      </QueryBoundary>

      <PaymentModal open={Boolean(paying)} amount={paying?.total ?? 0} method={method} onMethodChange={setMethod} pending={pay.isPending} error={pay.isError} onConfirm={() => pay.mutate(paying)} onClose={() => setPaying(null)} />
    </div>
  )
}
