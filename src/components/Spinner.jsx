import { useTranslation } from 'react-i18next'
import { Loader2 } from 'lucide-react'
import { cn } from '../lib/cn'

const sizes = { sm: 'h-4 w-4', md: 'h-6 w-6', lg: 'h-10 w-10' }

export default function Spinner({ size = 'md', className }) {
  const { t } = useTranslation()
  return (
    <span role="status" className={cn('inline-flex', className)}>
      <Loader2 className={cn('animate-spin text-brand-700', sizes[size])} aria-hidden />
      <span className="sr-only">{t('common.loading')}</span>
    </span>
  )
}

export function PageSpinner() {
  return <div className="flex min-h-[40vh] items-center justify-center"><Spinner size="lg" /></div>
}

// Placeholder block for loading skeletons.
export function Skeleton({ className }) {
  return <div className={cn('animate-pulse rounded-xl bg-slate-200/70', className)} aria-hidden />
}
