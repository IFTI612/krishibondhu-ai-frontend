import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { MessageCircleOff } from 'lucide-react'
import Button from '../Button'
import EmptyState from '../EmptyState'
import { Skeleton } from '../Spinner'
import Composer from './Composer'
import MessageList from './MessageList'
import ThreadHeader from './ThreadHeader'
import TopicCard from './TopicCard'
import { getConversation, markRead } from '../../api/messages'

// One open chat. Polls every few seconds for new messages (Phase 2: WebSocket push) and marks them read.
export default function ChatThread({ id, base }) {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const query = useQuery({ queryKey: ['conversation', id], queryFn: () => getConversation(id), refetchInterval: 2500 })
  const c = query.data
  const lastAt = c?.messages[c.messages.length - 1]?.createdAt
  const read = useMutation({
    mutationFn: (upTo) => markRead(id, upTo),
    onSuccess: () => ['unread', 'conversations'].forEach((key) => queryClient.invalidateQueries({ queryKey: [key] })),
  })
  const { mutate } = read
  useEffect(() => {
    if (c?.unread > 0 && lastAt) mutate(lastAt)
  }, [c?.unread, lastAt, mutate])

  if (query.isLoading) {
    return (
      <div className="flex h-full flex-col gap-3 bg-[#efeae2] p-3 lg:rounded-xl">
        <Skeleton className="h-14" />
        <Skeleton className="ms-auto h-12 w-2/3" />
        <Skeleton className="h-12 w-1/2" />
        <Skeleton className="ms-auto h-24 w-3/5" />
      </div>
    )
  }
  if (query.isError || !c) {
    return (
      <div className="p-4">
        <EmptyState icon={MessageCircleOff} title={t('chat.notFound')} description={t('chat.notFoundDesc')} action={<Button to={base}>{t('chat.back')}</Button>} />
      </div>
    )
  }
  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden bg-[#efeae2] lg:rounded-xl lg:border lg:border-slate-200">
      <ThreadHeader other={c.other} typing={c.typing} base={base} />
      <TopicCard product={c.product} order={c.order} role={c.role} />
      <MessageList messages={c.messages} role={c.role} typing={c.typing} other={c.other} />
      <Composer conversation={c} />
    </div>
  )
}
