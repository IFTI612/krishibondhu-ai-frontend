import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import { MessageCircle } from 'lucide-react'
import Button from '../Button'
import EmptyState from '../EmptyState'
import QueryBoundary from '../QueryBoundary'
import { Skeleton } from '../Spinner'
import { useAuthStore } from '../../store/useAuthStore'
import { getConversations } from '../../api/messages'
import { listTime, previewText } from '../../lib/chat'
import { fmtNum, pick } from '../../lib/format'
import { cn } from '../../lib/cn'

function Row({ c, active, base }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const unread = c.unread > 0
  return (
    <Link to={`${base}/${c.id}`} aria-current={active ? 'page' : undefined} className={cn('flex min-h-[4.5rem] items-center gap-3 px-3 py-2 transition hover:bg-slate-50', active && 'bg-brand-50 hover:bg-brand-50')}>
      <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-50 text-2xl" aria-hidden>
        {c.other.avatar}
        {c.product && <span className="absolute -bottom-1 -end-1 flex h-6 w-6 items-center justify-center rounded-full bg-white text-sm shadow">{c.product.emoji}</span>}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-2">
          <span className={cn('truncate text-slate-900', unread ? 'font-extrabold' : 'font-semibold')}>{pick(c.other, lang)}</span>
          <span className={cn('shrink-0 text-xs', unread ? 'font-bold text-brand-700' : 'text-slate-500')}>{listTime(c.last.createdAt, t, lang)}</span>
        </span>
        <span className="mt-0.5 flex items-center justify-between gap-2">
          <span className={cn('truncate text-sm', c.typing ? 'font-semibold text-brand-700' : unread ? 'font-semibold text-slate-800' : 'text-slate-500')}>
            {c.typing ? t('chat.typingShort') : previewText(c.last, t, lang)}
          </span>
          {unread && (
            <span className="flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full bg-brand-600 px-1.5 text-xs font-bold text-white">
              <span aria-hidden>{fmtNum(c.unread, lang)}</span>
              <span className="sr-only">{t('chat.unread', { count: c.unread, n: fmtNum(c.unread, lang) })}</span>
            </span>
          )}
        </span>
      </span>
    </Link>
  )
}

// Chat list, newest first, with unread counts. Polls every few seconds (Phase 2: WebSocket push).
export default function Inbox({ activeId, base }) {
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const query = useQuery({ queryKey: ['conversations', user.id], queryFn: getConversations, refetchInterval: 5000 })
  const farmer = user.role === 'farmer'
  return (
    <QueryBoundary
      query={query}
      loading={<div className="space-y-2">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-[4.5rem]" />)}</div>}
      isEmpty={(list) => list.length === 0}
      empty={(
        <EmptyState
          icon={MessageCircle} title={t('chat.emptyTitle')} description={t(farmer ? 'chat.emptyFarmer' : 'chat.emptyBusiness')}
          action={farmer ? <Button to="/farmer/products/new">{t('nav.addProduct')}</Button> : <Button to="/business">{t('orders.browse')}</Button>}
        />
      )}
    >
      {(list) => (
        <ul className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          {list.map((c) => <li key={c.id}><Row c={c} active={c.id === activeId} base={base} /></li>)}
        </ul>
      )}
    </QueryBoundary>
  )
}
