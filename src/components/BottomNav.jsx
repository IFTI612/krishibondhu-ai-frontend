import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { MoreHorizontal } from 'lucide-react'
import { AIBadge } from './Badge'
import NavBadge from './NavBadge'
import useUnreadCount from '../hooks/useUnreadCount'
import { cn } from '../lib/cn'

const tab = ({ isActive }) =>
  cn('flex min-h-14 min-w-0 flex-col items-center justify-center gap-0.5 px-1 text-[11px] font-medium', isActive ? 'text-brand-700' : 'text-slate-500')

// Mobile tab bar for farmers: items flagged `primary` become tabs, the rest live under "More".
export default function BottomNav({ items }) {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const [more, setMore] = useState(false)
  useEffect(() => setMore(false), [pathname])
  const unread = useUnreadCount()

  const primary = items.filter((i) => i.primary)
  const rest = items.filter((i) => !i.primary)

  return (
    <>
      {more && (
        <div className="fixed inset-0 z-30 lg:hidden">
          <button type="button" aria-label={t('common.closeMenu')} className="absolute inset-0 bg-slate-900/30" onClick={() => setMore(false)} />
          <div className="absolute inset-x-3 bottom-[4.5rem] grid animate-pop grid-cols-3 gap-2 rounded-2xl bg-white p-3 shadow-xl">
            {rest.map(({ to, icon: Icon, label, ai }) => (
              <NavLink key={to} to={to} className="flex min-h-20 flex-col items-center justify-center gap-1 rounded-xl bg-slate-50 px-1 text-center text-xs font-medium text-slate-700 hover:bg-brand-50">
                <Icon className="h-6 w-6 text-brand-700" aria-hidden />
                {t(label)}
                {ai && <AIBadge />}
              </NavLink>
            ))}
          </div>
        </div>
      )}
      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
        {primary.map(({ to, end, icon: Icon, label, badge }) => (
          <NavLink key={to} to={to} end={end} className={tab}>
            <span className="relative">
              <Icon className="h-6 w-6" aria-hidden />
              {badge === 'messages' && <NavBadge count={unread} className="absolute -end-3 -top-2 ring-2 ring-white" />}
            </span>
            <span className="max-w-full truncate">{t(label)}</span>
          </NavLink>
        ))}
        <button type="button" onClick={() => setMore((v) => !v)} aria-expanded={more} className={cn(tab({ isActive: more }), 'cursor-pointer')}>
          <MoreHorizontal className="h-6 w-6" aria-hidden />
          <span>{t('common.more')}</span>
        </button>
      </nav>
    </>
  )
}
