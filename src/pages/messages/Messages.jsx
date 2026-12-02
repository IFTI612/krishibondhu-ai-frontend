import { useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { MessageCircle } from 'lucide-react'
import ChatThread from '../../components/chat/ChatThread'
import Inbox from '../../components/chat/Inbox'
import { useAuthStore } from '../../store/useAuthStore'
import { cn } from '../../lib/cn'

// Farmer and business chats. Phone: the list, or one chat full screen. Desktop: list and chat side by side.
export default function Messages() {
  const { t } = useTranslation()
  const { id } = useParams()
  const role = useAuthStore((s) => s.user.role)
  const base = `/${role}/messages`
  return (
    <div className="lg:grid lg:h-[calc(100dvh-7rem)] lg:grid-cols-[20rem_minmax(0,1fr)] lg:gap-5">
      <section aria-labelledby="messages-title" className={cn('space-y-4 lg:min-h-0 lg:overflow-y-auto lg:pe-1', id && 'max-lg:hidden')}>
        <header>
          <h1 id="messages-title" className="text-2xl font-extrabold text-brand-900 sm:text-3xl">{t('chat.title')}</h1>
          <p className="mt-1 text-slate-600">{t('chat.sub')}</p>
        </header>
        <Inbox activeId={id} base={base} />
      </section>
      <section className={cn('min-h-0', id ? 'h-[calc(100dvh-4rem)] lg:h-full' : 'hidden lg:block')}>
        {id ? <ChatThread key={id} id={id} base={base} /> : (
          <div className="flex h-full flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-brand-700"><MessageCircle className="h-7 w-7" aria-hidden /></span>
            <p className="font-semibold text-slate-700">{t('chat.pick')}</p>
          </div>
        )}
      </section>
    </div>
  )
}
