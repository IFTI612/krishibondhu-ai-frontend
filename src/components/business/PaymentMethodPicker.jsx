import { useTranslation } from 'react-i18next'
import { CreditCard, Landmark, Smartphone } from 'lucide-react'
import { cn } from '../../lib/cn'

export const METHODS = [
  { id: 'bKash', icon: Smartphone, tone: 'bg-pink-100 text-pink-700' },
  { id: 'Nagad', icon: Smartphone, tone: 'bg-orange-100 text-orange-700' },
  { id: 'Card', icon: CreditCard, tone: 'bg-sky-100 text-sky-700' },
  { id: 'Bank', icon: Landmark, tone: 'bg-slate-100 text-slate-700' },
]

export default function PaymentMethodPicker({ value, onChange, name = 'payment-method' }) {
  const { t } = useTranslation()
  return (
    <div className="grid gap-3 sm:grid-cols-2" role="radiogroup">
      {METHODS.map(({ id, icon: Icon, tone }) => (
        <label key={id} className="cursor-pointer">
          <input type="radio" name={name} value={id} checked={value === id} onChange={() => onChange(id)} className="peer sr-only" />
          <span className={cn('flex min-h-14 items-center gap-3 rounded-xl border border-slate-300 bg-white px-3 transition hover:bg-slate-50', 'peer-checked:border-brand-700 peer-checked:bg-brand-50 peer-checked:ring-2 peer-checked:ring-brand-200 peer-focus-visible:outline-2 peer-focus-visible:outline-brand-700')}>
            <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-lg', tone)}><Icon className="h-5 w-5" aria-hidden /></span>
            <span className="font-semibold text-slate-900">{t(`pay.methods.${id}`)}</span>
          </span>
        </label>
      ))}
    </div>
  )
}
