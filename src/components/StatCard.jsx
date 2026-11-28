import { TrendingDown, TrendingUp } from 'lucide-react'
import Card from './Card'
import { cn } from '../lib/cn'

const tones = {
  green: 'bg-brand-100 text-brand-700',
  amber: 'bg-accent-100 text-accent-700',
  blue: 'bg-sky-100 text-sky-700',
  violet: 'bg-violet-100 text-ai-700',
}

export default function StatCard({ icon: Icon, label, value, trend, trendLabel, hint, tone = 'green' }) {
  const up = trend >= 0
  const TrendIcon = up ? TrendingUp : TrendingDown
  return (
    <Card className="flex items-start gap-4">
      {Icon && (
        <span className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-xl', tones[tone])}>
          <Icon className="h-5 w-5" aria-hidden />
        </span>
      )}
      <div className="min-w-0">
        <p className="truncate text-sm text-slate-500">{label}</p>
        <p className="mt-0.5 text-2xl font-bold text-slate-900">{value}</p>
        {(trend !== undefined || hint) && (
          <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
            {trend !== undefined && (
              <span className={cn('inline-flex items-center gap-0.5 font-semibold', up ? 'text-brand-700' : 'text-red-600')}>
                <TrendIcon className="h-3 w-3" aria-hidden />
                {trendLabel ?? `${Math.abs(trend)}%`}
              </span>
            )}
            {hint}
          </p>
        )}
      </div>
    </Card>
  )
}
