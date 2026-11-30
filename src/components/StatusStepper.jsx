import { useTranslation } from 'react-i18next'
import { AlertTriangle, Check } from 'lucide-react'
import { fmtNum } from '../lib/format'
import { cn } from '../lib/cn'

// Where a failed order stops on the stepper (shown in red).
const FAIL_AT = { disputed: 'delivered', refunded: 'delivered', rejected: 'requested' }
export const ORDER_FLOW = ['requested', 'accepted', 'paid', 'shipped', 'delivered', 'confirmed']

// Horizontal stepper. Disputed, refunded and rejected orders stop with a red marker.
export default function StatusStepper({ status, className }) {
  const { t, i18n } = useTranslation()
  const failed = status in FAIL_AT
  const idx = failed ? ORDER_FLOW.indexOf(FAIL_AT[status]) : Math.max(0, ORDER_FLOW.indexOf(status))
  const complete = status === 'confirmed'

  return (
    <ol className={cn('flex w-full', className)}>
      {ORDER_FLOW.map((step, i) => {
        const done = i < idx || (complete && i === idx)
        const current = i === idx && !complete
        return (
          <li key={step} className="relative flex flex-1 flex-col items-center text-center" aria-current={current ? 'step' : undefined}>
            {i < ORDER_FLOW.length - 1 && (
              <span className="absolute start-1/2 top-4 h-1 w-full -translate-y-1/2 bg-slate-200" aria-hidden>
                <span className={cn('block h-full bg-brand-600 transition-all duration-700', done ? 'w-full' : 'w-0')} />
              </span>
            )}
            <span
              className={cn(
                'relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold transition-colors duration-500',
                done && 'border-brand-600 bg-brand-600 text-white',
                current && !failed && 'border-brand-600 bg-white text-brand-700 ring-4 ring-brand-100',
                current && failed && 'border-red-500 bg-red-500 text-white ring-4 ring-red-100',
                !done && !current && 'border-slate-300 bg-white text-slate-400',
              )}
            >
              {done ? <Check className="h-4 w-4" aria-hidden /> : current && failed ? <AlertTriangle className="h-4 w-4" aria-hidden /> : fmtNum(i + 1, i18n.language)}
            </span>
            <span className={cn('mt-2 px-0.5 text-[11px] leading-tight sm:text-xs', done || current ? 'font-semibold text-slate-800' : 'text-slate-400')}>
              {t(`status.${step}`)}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
