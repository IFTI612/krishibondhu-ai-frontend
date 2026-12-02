import { useTranslation } from 'react-i18next'
import { Check, CheckCheck, ShieldAlert } from 'lucide-react'
import ListenButton from './ListenButton'
import OfferCard from './OfferCard'
import RequestCard from './RequestCard'
import SystemLine from './SystemLine'
import VoiceNote from './VoiceNote'
import { QUICK, isRisky, messageText } from '../../lib/chat'
import { scriptOf } from '../../lib/speech'
import { fmtTime } from '../../lib/format'
import { cn } from '../../lib/cn'

// Time, and for my own messages ✓ sent / ✓✓ seen.
function Meta({ m }) {
  const { t, i18n } = useTranslation()
  return (
    <span className="mt-1 flex items-center justify-end gap-1 text-[11px] text-slate-500">
      {fmtTime(m.createdAt, i18n.language)}
      {m.mine && (m.seen ? <CheckCheck className="h-4 w-4 text-sky-500" aria-hidden /> : <Check className="h-4 w-4" aria-hidden />)}
      {m.mine && <span className="sr-only">{t(m.seen ? 'chat.seen' : 'chat.sent')}</span>}
    </span>
  )
}

function Body({ m, text }) {
  const { t } = useTranslation()
  if (m.type === 'quick') {
    return <p className="text-base font-medium text-slate-900"><span aria-hidden className="me-1.5 text-xl">{QUICK[m.key]?.emoji}</span>{text}</p>
  }
  if (m.type === 'voice') return <VoiceNote src={m.media} duration={m.duration} mine={m.mine} />
  if (m.type === 'photo') {
    return (
      <figure>
        {m.media
          ? <img src={m.media} alt={m.caption || t('chat.preview.photo')} className="max-h-64 w-64 max-w-full rounded-xl object-cover" />
          : <span role="img" aria-label={t('chat.preview.photo')} className="flex h-40 w-56 max-w-full items-center justify-center rounded-xl bg-gradient-to-br from-brand-100 to-accent-100 text-7xl">{m.emoji ?? '📷'}</span>}
        {m.caption && <figcaption className="mt-1 text-sm text-slate-800">{m.caption}</figcaption>}
      </figure>
    )
  }
  return <p className="whitespace-pre-wrap break-words text-[15px] text-slate-900">{text}</p>
}

// One chat message. Incoming text gets a 🔊 button and, if it asks for money or a phone number, a scam warning.
export default function MessageBubble({ m, role }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  if (m.type === 'system') return <SystemLine m={m} />

  const card = m.type === 'offer' ? <OfferCard m={m} role={role} /> : m.type === 'request' ? <RequestCard m={m} role={role} /> : null
  const text = messageText(m, t, lang)
  const risky = !m.mine && m.type === 'text' ? isRisky(m.text) : null
  const listen = !m.mine && (m.type === 'text' || m.type === 'quick' || (m.type === 'photo' && m.caption))
  return (
    <div className={cn('flex flex-col gap-1', m.mine ? 'items-end' : 'items-start')}>
      <div className={cn('flex w-full items-end gap-2', m.mine ? 'justify-end' : 'justify-start')}>
        <div className={cn('flex max-w-[85%] flex-col sm:max-w-[70%]', m.mine ? 'items-end' : 'items-start')}>
          {card ?? (
            <div className={cn('rounded-2xl px-3 py-2 shadow-sm', m.mine ? 'rounded-ee-sm bg-[#d9fdd3]' : 'rounded-es-sm bg-white')}>
              <Body m={m} text={text} />
              <Meta m={m} />
            </div>
          )}
          {card && <Meta m={m} />}
        </div>
        {listen && <ListenButton text={text} lang={m.type === 'quick' ? lang : scriptOf(text)} />}
      </div>
      {risky && (
        <p role="alert" className="flex max-w-[85%] items-start gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-800 sm:max-w-[70%]">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />{t(`chat.warn.${risky}`)}
        </p>
      )}
    </div>
  )
}
