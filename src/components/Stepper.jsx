import { useTranslation } from 'react-i18next'
import { Minus, Plus } from 'lucide-react'
import { inputCls } from './Field'
import { cn } from '../lib/cn'

const btn = 'flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 active:scale-95 disabled:opacity-40'

// Number box with big − and + buttons: easier than typing for people who rarely use a phone keyboard.
export default function Stepper({ id, label, value, onChange, step = 1, min = 1, max, prefix, suffix, invalid, describedBy }) {
  const { t } = useTranslation()
  const n = Number(value) || 0
  const set = (v) => onChange(String(Math.max(min, max != null ? Math.min(max, v) : v)))
  return (
    <div className="flex items-stretch gap-2">
      <button type="button" className={btn} onClick={() => set(n - step)} disabled={n <= min} aria-label={t('common.decrease', { label })}>
        <Minus className="h-6 w-6" aria-hidden />
      </button>
      <div className="relative min-w-0 flex-1">
        {prefix && <span className="pointer-events-none absolute inset-y-0 start-3 flex items-center text-lg font-bold text-slate-500">{prefix}</span>}
        <input
          id={id} type="number" inputMode="numeric" min={min} max={max} value={value} onChange={(e) => onChange(e.target.value)}
          aria-invalid={invalid || undefined} aria-describedby={describedBy}
          className={cn(inputCls, 'h-14 text-center text-xl font-extrabold', prefix && 'ps-8', suffix && 'pe-12')}
        />
        {suffix && <span className="pointer-events-none absolute inset-y-0 end-3 flex items-center text-sm font-semibold text-slate-500">{suffix}</span>}
      </div>
      <button type="button" className={btn} onClick={() => set(n + step)} disabled={max != null && n >= max} aria-label={t('common.increase', { label })}>
        <Plus className="h-6 w-6" aria-hidden />
      </button>
    </div>
  )
}
