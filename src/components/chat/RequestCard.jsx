import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useMutation } from '@tanstack/react-query'
import { HandCoins } from 'lucide-react'
import Button from '../Button'
import { useToast } from '../Toast'
import ListenButton from './ListenButton'
import OfferSheet from './OfferSheet'
import useChatRefresh from '../../hooks/useChatRefresh'
import { sendMessage } from '../../api/messages'
import { messageText } from '../../lib/chat'
import { fmtNum, pick } from '../../lib/format'

// A bulk request from a business. The farmer answers it with a price offer.
export default function RequestCard({ m, role }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const toast = useToast()
  const refresh = useChatRefresh()
  const [open, setOpen] = useState(false)
  const reply = useMutation({
    mutationFn: (offer) => sendMessage(m.conversationId, { type: 'offer', productId: m.productId, ...offer }),
    onSuccess: () => { refresh(); setOpen(false) },
    onError: () => toast.error(t('chat.sendFailed')),
  })
  const p = m.product
  const onSale = p.status === 'active' && p.quantityKg > 0

  return (
    <div className="w-72 max-w-full rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
      <p className="text-sm font-bold text-slate-700"><span aria-hidden>📦 </span>{t('chat.request.title')}</p>
      <div className="mt-2 flex items-start gap-3">
        <span className="text-4xl" aria-hidden>{p.emoji}</span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-slate-900">{pick(p, lang)}</p>
          <p className="text-xl font-extrabold text-slate-900">{fmtNum(m.quantityKg, lang)} {t('units.kg')}</p>
        </div>
        {!m.mine && <ListenButton text={messageText(m, t, lang)} lang={lang} />}
      </div>
      {m.note && <p className="mt-2 whitespace-pre-wrap break-words rounded-lg bg-slate-50 px-2 py-1.5 text-sm text-slate-700">{m.note}</p>}
      {role === 'farmer' && (onSale
        ? <Button icon={HandCoins} onClick={() => { reply.reset(); setOpen(true) }} className="mt-3 w-full">{t('chat.request.reply')}</Button>
        : <p className="mt-2 text-sm text-slate-500">{t('chat.request.unavailable')}</p>)}
      {m.mine && <p className="mt-2 text-sm text-slate-500">{t('chat.request.waiting')}</p>}
      {role === 'farmer' && onSale && (
        <OfferSheet
          open={open} onClose={() => setOpen(false)} product={p}
          initial={{ pricePerKg: p.pricePerKg, quantityKg: Math.min(m.quantityKg, p.quantityKg) }}
          pending={reply.isPending} error={reply.isError} onSubmit={(offer) => reply.mutate(offer)}
        />
      )}
    </div>
  )
}
