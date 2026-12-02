import { Fragment, useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import MessageBubble from './MessageBubble'
import { dayLabel, sameDay } from '../../lib/chat'
import { pick } from '../../lib/format'

function Typing({ name }) {
  const { t } = useTranslation()
  return (
    <div className="flex justify-start">
      <div className="flex gap-1 rounded-2xl rounded-es-sm bg-white px-4 py-3 shadow-sm">
        {[0, 150, 300].map((d) => <span key={d} className="h-2 w-2 animate-bounce rounded-full bg-slate-400" style={{ animationDelay: `${d}ms` }} aria-hidden />)}
        <span className="sr-only">{t('chat.typing', { name })}</span>
      </div>
    </div>
  )
}

// Scrollable message history with day separators. Jumps to the newest message when one arrives.
export default function MessageList({ messages, role, typing, other }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const ref = useRef(null)
  const lastId = messages[messages.length - 1]?.id
  useEffect(() => {
    if (ref.current) ref.current.scrollTop = ref.current.scrollHeight
  }, [lastId, typing])

  return (
    <div ref={ref} role="log" aria-label={t('chat.historyLabel', { name: pick(other, lang) })} className="min-h-0 flex-1 space-y-2 overflow-y-auto px-3 py-4">
      {messages.length === 0 && (
        <p className="mx-auto max-w-xs rounded-xl bg-white/80 px-4 py-3 text-center text-sm text-slate-600 shadow-sm">
          <span aria-hidden className="mb-1 block text-3xl">👋</span>{t('chat.emptyThread')}
        </p>
      )}
      {messages.map((m, i) => (
        <Fragment key={m.id}>
          {(i === 0 || !sameDay(messages[i - 1].createdAt, m.createdAt)) && (
            <p className="flex justify-center"><span className="rounded-lg bg-white/90 px-3 py-1 text-xs font-semibold text-slate-600 shadow-sm">{dayLabel(m.createdAt, t, lang)}</span></p>
          )}
          <MessageBubble m={m} role={role} />
        </Fragment>
      ))}
      {typing && <Typing name={pick(other, lang)} />}
    </div>
  )
}
