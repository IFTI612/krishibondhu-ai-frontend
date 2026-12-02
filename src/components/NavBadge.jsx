import { useTranslation } from 'react-i18next'
import { fmtNum } from '../lib/format'
import { cn } from '../lib/cn'

// Red count pill for unread chat messages. Shows "9+" above nine so it stays small on the tab bar.
export default function NavBadge({ count, className }) {
  const { t, i18n } = useTranslation()
  if (!count) return null
  const lang = i18n.language
  return (
    <span className={cn('inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1.5 text-[11px] font-bold text-white', className)}>
      <span aria-hidden>{count > 9 ? `${fmtNum(9, lang)}+` : fmtNum(count, lang)}</span>
      <span className="sr-only">{t('chat.unread', { count, n: fmtNum(count, lang) })}</span>
    </span>
  )
}
