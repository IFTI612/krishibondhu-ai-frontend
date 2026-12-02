import { NavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { X } from 'lucide-react'
import Logo from './Logo'
import { AIBadge } from './Badge'
import Badge from './Badge'
import NavBadge from './NavBadge'
import useUnreadCount from '../hooks/useUnreadCount'
import { useAuthStore } from '../store/useAuthStore'
import { pick } from '../lib/format'
import { cn } from '../lib/cn'

function NavList({ items, onNavigate }) {
  const { t } = useTranslation()
  const unread = useUnreadCount()
  return (
    <nav className="flex flex-col gap-1 p-3">
      {items.map(({ to, end, icon: Icon, label, ai, badge }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              'flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition',
              isActive ? 'bg-brand-50 font-semibold text-brand-800' : 'text-slate-600 hover:bg-slate-100',
            )
          }
        >
          <Icon className="h-5 w-5 shrink-0" aria-hidden />
          <span className="flex-1">{t(label)}</span>
          {ai && <AIBadge />}
          {badge === 'messages' && <NavBadge count={unread} />}
        </NavLink>
      ))}
    </nav>
  )
}

// Desktop: sticky sidebar. Mobile: slide-in drawer (disabled for farmers, who get BottomNav).
export default function Sidebar({ items, open, onClose, drawer = true }) {
  const { t, i18n } = useTranslation()
  const user = useAuthStore((s) => s.user)
  return (
    <>
      <aside className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-64 shrink-0 overflow-y-auto border-e border-slate-200 bg-white lg:block">
        <NavList items={items} />
      </aside>
      {drawer && open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button type="button" aria-label={t('common.closeMenu')} className="absolute inset-0 bg-slate-900/40" onClick={onClose} />
          <aside className="absolute inset-y-0 start-0 w-72 animate-slide-in bg-white shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4">
              <Logo />
              <button type="button" onClick={onClose} aria-label={t('common.closeMenu')} className="flex h-11 w-11 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100">
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>
            {user && (
              <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-50 text-xl" aria-hidden>{user.avatar}</span>
                <div className="min-w-0">
                  <p className="truncate font-semibold text-slate-900">{pick(user, i18n.language)}</p>
                  <Badge variant="blue">{t(`roles.${user.role}`)}</Badge>
                </div>
              </div>
            )}
            <NavList items={items} onNavigate={onClose} />
          </aside>
        </div>
      )}
    </>
  )
}
