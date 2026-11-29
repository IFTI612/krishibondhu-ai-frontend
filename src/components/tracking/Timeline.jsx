import { useTranslation } from 'react-i18next'
import { Check } from 'lucide-react'
import { fmtDateTime } from '../../lib/format'
import { cn } from '../../lib/cn'

const FAIL = ['disputed', 'refunded', 'rejected']

// Vertical log of status changes, newest first.
export default function Timeline({ timeline }) {
  const { t, i18n } = useTranslation()
  const items = [...timeline].reverse()
  return (
    <ol className="space-y-4">
      {items.map((e, i) => (
        <li key={`${e.status}-${e.timestamp}`} className="flex gap-3">
          <span className="flex flex-col items-center">
            <span className={cn('flex h-7 w-7 items-center justify-center rounded-full text-white', FAIL.includes(e.status) ? 'bg-red-500' : i === 0 ? 'bg-brand-700 ring-4 ring-brand-100' : 'bg-brand-600')}>
              <Check className="h-4 w-4" aria-hidden />
            </span>
            {i < items.length - 1 && <span className="mt-1 w-0.5 flex-1 bg-slate-200" aria-hidden />}
          </span>
          <div className="pb-1">
            <p className="font-semibold text-slate-900">{t(`status.${e.status}`)}</p>
            <p className="text-xs text-slate-500">{fmtDateTime(e.timestamp, i18n.language)}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}
