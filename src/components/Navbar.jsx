import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { LogOut, Menu } from 'lucide-react'
import { useQueryClient } from '@tanstack/react-query'
import Logo from './Logo'
import Badge from './Badge'
import Button from './Button'
import { useToast } from './Toast'
import { useAuthStore } from '../store/useAuthStore'
import { useLangStore } from '../store/useLangStore'
import { ROLE_HOME } from '../layouts/navConfig'
import { cn } from '../lib/cn'

const ROLE_VARIANT = { farmer: 'green', business: 'blue', bank: 'neutral', admin: 'amber' }

// variant "public": logo + language + login. variant "app": adds menu button, user, role badge, logout.
export default function Navbar({ variant = 'public', onMenu }) {
  const { t, i18n } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const toggleLang = useLangStore((s) => s.toggleLang)
  const navigate = useNavigate()
  const toast = useToast()
  const queryClient = useQueryClient()
  const isApp = variant === 'app' && user

  const handleLogout = () => {
    logout()
    queryClient.clear()
    toast.info(t('common.loggedOut'))
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur">
      <div className={cn('flex h-16 items-center gap-1.5 px-3 sm:gap-2 sm:px-6', !isApp && 'mx-auto max-w-6xl')}>
        {isApp && onMenu && (
          <button type="button" onClick={onMenu} aria-label={t('common.openMenu')} className="-ms-2 flex h-11 w-11 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 lg:hidden">
            <Menu className="h-6 w-6" aria-hidden />
          </button>
        )}
        <Logo to={isApp ? ROLE_HOME[user.role] : '/'} />

        <div className="ms-auto flex items-center gap-2">
          {isApp && (
            <div className="me-1 flex items-center gap-2">
              <span className="hidden h-9 w-9 items-center justify-center rounded-full bg-brand-50 text-lg sm:flex" aria-hidden>{user.avatar}</span>
              <span className="hidden max-w-40 truncate text-sm font-semibold text-slate-800 md:block">
                {i18n.language === 'bn' ? user.nameBn : user.name}
              </span>
              <Badge variant={ROLE_VARIANT[user.role]} className={onMenu ? 'max-sm:hidden' : 'max-[25rem]:hidden'}>{t(`roles.${user.role}`)}</Badge>
            </div>
          )}
          <Button variant="outline" onClick={toggleLang} aria-label={t('common.language')} className="px-2.5">
            {t('common.switchTo')}
          </Button>
          {isApp ? (
            <Button variant="ghost" icon={LogOut} onClick={handleLogout} aria-label={t('common.logout')}>
              <span className="hidden sm:inline">{t('common.logout')}</span>
            </Button>
          ) : user ? (
            <Button to={ROLE_HOME[user.role]}>{t('nav.dashboard')}</Button>
          ) : (
            <Button to="/login">{t('common.login')}</Button>
          )}
        </div>
      </div>
    </header>
  )
}
