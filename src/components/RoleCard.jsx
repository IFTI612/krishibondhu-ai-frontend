import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowRight, Building2, Landmark, Loader2, Tractor, UserCog } from 'lucide-react'
import { cn } from '../lib/cn'

const META = {
  farmer: { icon: Tractor, tone: 'bg-brand-100 text-brand-700' },
  business: { icon: Building2, tone: 'bg-sky-100 text-sky-700' },
  bank: { icon: Landmark, tone: 'bg-indigo-100 text-indigo-700' },
  admin: { icon: UserCog, tone: 'bg-accent-100 text-accent-700' },
}

// Renders a Link when `to` is given, otherwise a button (used by Login).
export default function RoleCard({ role, to, onClick, loading, disabled }) {
  const { t } = useTranslation()
  const { icon: Icon, tone } = META[role]
  const cls = cn(
    'group flex min-h-48 w-full flex-col items-start gap-3 rounded-2xl border border-slate-200 bg-white p-6 text-start shadow-sm transition',
    'hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md disabled:pointer-events-none disabled:opacity-60',
  )
  const body = (
    <>
      <span className={cn('flex h-14 w-14 items-center justify-center rounded-2xl', tone)}>
        {loading ? <Loader2 className="h-7 w-7 animate-spin" aria-hidden /> : <Icon className="h-7 w-7" aria-hidden />}
      </span>
      <span className="text-xl font-bold text-slate-900">{t(`roles.${role}`)}</span>
      <span className="text-sm text-slate-600">{t(`roleDesc.${role}`)}</span>
      <span className="mt-auto inline-flex items-center gap-1 text-sm font-semibold text-brand-700">
        {t('login.continue')}
        <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1 rtl:rotate-180" aria-hidden />
      </span>
    </>
  )
  return to ? (
    <Link to={to} className={cls}>{body}</Link>
  ) : (
    <button type="button" onClick={onClick} disabled={disabled} className={cls}>{body}</button>
  )
}
