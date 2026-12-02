import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import { MessagesSquare } from 'lucide-react'
import QueryBoundary from '../QueryBoundary'
import { Skeleton } from '../Spinner'
import VoiceNote from './VoiceNote'
import { getOrderConversation } from '../../api/messages'
import { QUICK, SYSTEM_EMOJI, messageText } from '../../lib/chat'
import { fmtDateTime, pick } from '../../lib/format'
import { cn } from '../../lib/cn'

function Row({ m, farmer, buyer }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  if (m.side === 'system') {
    return (
      <li className="text-center text-xs text-slate-700">
        <span className="inline-block rounded-lg bg-[#fff5c4] px-2 py-1">{SYSTEM_EMOJI[m.event]} {messageText(m, t, lang)} · {fmtDateTime(m.createdAt, lang)}</span>
      </li>
    )
  }
  const isFarmer = m.side === 'farmer'
  const who = isFarmer ? farmer : buyer
  return (
    <li className={cn('flex', isFarmer ? 'justify-end' : 'justify-start')}>
      <div className={cn('max-w-[85%] rounded-xl px-3 py-2 text-sm shadow-sm', isFarmer ? 'bg-sky-50' : 'bg-white')}>
        <p className="text-xs font-bold text-slate-600">{who.avatar} {pick(who, lang)} · {t(isFarmer ? 'orders.farmer' : 'orders.buyer')}</p>
        {m.type === 'voice' && <VoiceNote src={m.media} duration={m.duration} />}
        {m.type === 'photo' && (m.media
          ? <img src={m.media} alt={m.caption || t('chat.preview.photo')} className="mt-1 max-h-48 rounded-lg" />
          : <span role="img" aria-label={t('chat.preview.photo')} className="mt-1 block text-5xl">{m.emoji ?? '📷'}</span>)}
        {m.type !== 'voice' && (m.type !== 'photo' || m.caption) && (
          <p className="mt-0.5 whitespace-pre-wrap break-words text-slate-900">{m.type === 'quick' && `${QUICK[m.key]?.emoji ?? ''} `}{messageText(m, t, lang)}</p>
        )}
        <p className="mt-1 text-[11px] text-slate-500">{fmtDateTime(m.createdAt, lang)}</p>
      </div>
    </li>
  )
}

// Admin, read-only: the farmer–buyer chat behind a disputed order, as evidence. Nothing here can be sent or changed.
export default function ConversationEvidence({ orderId }) {
  const { t } = useTranslation()
  const query = useQuery({ queryKey: ['orderChat', orderId], queryFn: () => getOrderConversation(orderId) })
  return (
    <section className="space-y-3 rounded-xl border border-slate-200 p-4">
      <h3 className="flex items-center gap-2 font-bold text-slate-900"><MessagesSquare className="h-5 w-5 text-brand-700" aria-hidden />{t('chat.evidence.title')}</h3>
      <p className="text-sm text-slate-500">{t('chat.evidence.desc')}</p>
      <QueryBoundary
        query={query} loading={<Skeleton className="h-40" />}
        isEmpty={(d) => d.messages.length === 0} empty={<p className="text-sm italic text-slate-500">{t('chat.evidence.empty')}</p>}
      >
        {({ farmer, buyer, messages }) => (
          <ol className="max-h-96 space-y-2 overflow-y-auto rounded-xl bg-[#efeae2] p-3" aria-label={t('chat.evidence.title')}>
            {messages.map((m) => <Row key={m.id} m={m} farmer={farmer} buyer={buyer} />)}
          </ol>
        )}
      </QueryBoundary>
    </section>
  )
}
