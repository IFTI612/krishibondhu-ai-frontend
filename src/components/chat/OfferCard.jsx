import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useMutation } from '@tanstack/react-query'
import { Check, ClipboardList, Repeat, ShoppingCart, X } from 'lucide-react'
import Badge from '../Badge'
import Button from '../Button'
import { useToast } from '../Toast'
import ListenButton from './ListenButton'
import OfferSheet from './OfferSheet'
import PriceCheck from './PriceCheck'
import useChatRefresh from '../../hooks/useChatRefresh'
import { respondToOffer } from '../../api/messages'
import { fmtBDT, fmtNum, pick } from '../../lib/format'
import { cn } from '../../lib/cn'

const VARIANT = { pending: 'amber', accepted: 'green', ordered: 'green', declined: 'red', countered: 'neutral' }

// A price offer in the chat. The other side can accept, counter or decline with one tap; once accepted the business
// orders at the agreed price.
export default function OfferCard({ m, role }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const navigate = useNavigate()
  const toast = useToast()
  const refresh = useChatRefresh()
  const [counterOpen, setCounterOpen] = useState(false)
  const respond = useMutation({
    mutationFn: ({ action, counter }) => respondToOffer(m.id, action, counter),
    onSuccess: (_, { action }) => {
      refresh()
      setCounterOpen(false)
      if (action === 'accept') toast.success(t(role === 'business' ? 'chat.offer.acceptedBuyer' : 'chat.offer.acceptedFarmer'))
    },
    onError: (e) => toast.error(e.message === 'Quantity not available' ? t('chat.offer.noStock') : t('chat.sendFailed')),
  })
  const busy = (action) => respond.isPending && respond.variables?.action === action

  const p = m.product
  const onSale = p.status === 'active' && p.quantityKg > 0
  const open = !m.mine && m.status === 'pending'
  const words = { price: fmtBDT(m.pricePerKg, lang), qty: fmtNum(m.quantityKg, lang), crop: pick(p, lang), total: fmtBDT(m.pricePerKg * m.quantityKg, lang) }

  return (
    <div className={cn('w-72 max-w-full rounded-2xl border bg-white p-3 shadow-sm', m.mine ? 'border-brand-300' : 'border-slate-200', ['countered', 'declined'].includes(m.status) && 'opacity-70')}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-bold text-slate-700"><span aria-hidden>💰 </span>{t(m.mine ? 'chat.offer.yours' : 'chat.offer.theirs')}</p>
        <Badge variant={VARIANT[m.status]}>{t(`chat.offer.status.${m.status}`)}</Badge>
      </div>
      <div className="mt-2 flex items-start gap-3">
        <span className="text-4xl" aria-hidden>{p.emoji}</span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-slate-900">{words.crop}</p>
          <p className="text-2xl font-extrabold text-brand-800">{words.price}<span className="text-sm font-medium text-slate-500">/{t('units.kg')}</span></p>
          <p className="text-sm text-slate-600">{fmtNum(m.quantityKg, lang)} {t('units.kg')} · {t('chat.offer.total', { total: words.total })}</p>
        </div>
        {!m.mine && <ListenButton text={t('chat.speak.offer', words)} lang={lang} />}
      </div>

      {m.status === 'pending' && <PriceCheck price={m.pricePerKg} crop={p.crop} className="mt-2" />}
      {open && (
        <div className="mt-3 grid gap-2">
          <Button icon={Check} loading={busy('accept')} disabled={respond.isPending} onClick={() => respond.mutate({ action: 'accept' })}>{t('chat.offer.accept')}</Button>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" icon={Repeat} disabled={!onSale || respond.isPending} onClick={() => { respond.reset(); setCounterOpen(true) }}>{t('chat.offer.counter')}</Button>
            <Button variant="outline" icon={X} loading={busy('decline')} disabled={respond.isPending} onClick={() => respond.mutate({ action: 'decline' })} className="text-red-700">{t('chat.offer.decline')}</Button>
          </div>
        </div>
      )}
      {m.mine && m.status === 'pending' && <p className="mt-2 text-sm text-slate-500">{t('chat.offer.waiting')}</p>}
      {m.status === 'accepted' && role === 'business' && (
        <Button icon={ShoppingCart} onClick={() => navigate(`/business/checkout/${m.productId}?qty=${m.quantityKg}&offer=${m.id}`)} className="mt-3 w-full">
          {t('chat.offer.order', { price: words.price })}
        </Button>
      )}
      {m.status === 'accepted' && role === 'farmer' && <p className="mt-2 text-sm font-medium text-brand-800">{t('chat.offer.waitOrder')}</p>}
      {m.status === 'ordered' && m.orderId && (
        <Button variant="secondary" icon={ClipboardList} to={role === 'business' ? `/business/orders/${m.orderId}` : '/farmer/orders'} className="mt-3 w-full">
          {t('chat.viewOrder')}
        </Button>
      )}

      {onSale && (
        <OfferSheet
          open={counterOpen} onClose={() => setCounterOpen(false)} product={p} initial={m}
          title={t('chat.offer.counterTitle')} submitLabel={t('chat.offer.sendCounter')}
          pending={respond.isPending} error={respond.isError}
          onSubmit={(counter) => respond.mutate({ action: 'counter', counter })}
        />
      )}
    </div>
  )
}
