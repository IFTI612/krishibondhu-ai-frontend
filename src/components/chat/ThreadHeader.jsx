import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, BadgeCheck } from 'lucide-react'
import { pick } from '../../lib/format'

// Who you are talking to. The back arrow returns to the chat list on phones (the list is always visible on desktop).
export default function ThreadHeader({ other, typing, base }) {
  const { t, i18n } = useTranslation()
  return (
    <header className="flex items-center gap-2 border-b border-slate-200 bg-white px-2 py-2">
      <Link to={base} aria-label={t('chat.back')} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 lg:hidden">
        <ArrowLeft className="h-6 w-6" aria-hidden />
      </Link>
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-50 text-2xl" aria-hidden>{other.avatar}</span>
      <div className="min-w-0 flex-1">
        <h2 className="flex items-center gap-1.5 font-bold text-slate-900">
          <span className="truncate">{pick(other, i18n.language)}</span>
          {other.verified && <BadgeCheck className="h-4 w-4 shrink-0 text-brand-600" aria-hidden />}
          {other.verified && <span className="sr-only">{t('chat.verified')}</span>}
        </h2>
        <p className="truncate text-xs text-slate-500">
          {typing
            ? <span className="font-semibold text-brand-700">{t('chat.typingShort')}</span>
            : `${t(`roles.${other.role}`)} · ${t(`districts.${other.district}`)}`}
        </p>
      </div>
    </header>
  )
}
