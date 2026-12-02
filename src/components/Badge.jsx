import { useTranslation } from 'react-i18next'
import { Sparkles } from 'lucide-react'
import { cn } from '../lib/cn'

const styles = {
  neutral: 'bg-slate-100 text-slate-700',
  green: 'bg-brand-100 text-brand-800',
  amber: 'bg-accent-100 text-accent-800',
  red: 'bg-red-100 text-red-700',
  blue: 'bg-sky-100 text-sky-700',
}

export default function Badge({ variant = 'neutral', icon: Icon, className, children }) {
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold', styles[variant], className)}>
      {Icon && <Icon className="h-3 w-3" aria-hidden />}
      {children}
    </span>
  )
}

// Used only on AI-powered features, so users can see which results come from AI.
export function AIBadge({ className }) {
  const { t } = useTranslation()
  return (
    <span
      title={t('common.aiPowered')}
      className={cn('inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-ai-700 to-ai-500 px-2 py-0.5 text-[11px] font-bold text-white', className)}
    >
      <Sparkles className="h-3 w-3" aria-hidden />
      {t('common.ai')}
    </span>
  )
}

const STATUS_VARIANT = {
  requested: 'amber', accepted: 'blue', paid: 'blue', shipped: 'blue',
  delivered: 'green', confirmed: 'green', disputed: 'red', rejected: 'red', refunded: 'neutral',
}

export function StatusBadge({ status, className }) {
  const { t } = useTranslation()
  return <Badge variant={STATUS_VARIANT[status] ?? 'neutral'} className={className}>{t(`status.${status}`)}</Badge>
}
