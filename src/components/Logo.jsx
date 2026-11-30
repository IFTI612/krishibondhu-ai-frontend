import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Sprout } from 'lucide-react'
import { AIBadge } from './Badge'
import { cn } from '../lib/cn'

export default function Logo({ to = '/', light = false, className }) {
  const { t } = useTranslation()
  return (
    <Link to={to} className={cn('inline-flex items-center gap-2', className)}>
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-700 text-white">
        <Sprout className="h-5 w-5" aria-hidden />
      </span>
      <span className={cn('text-lg font-extrabold', light ? 'text-white' : 'text-brand-900')}>{t('common.brand')}</span>
      <AIBadge className="max-[400px]:hidden" />
    </Link>
  )
}
