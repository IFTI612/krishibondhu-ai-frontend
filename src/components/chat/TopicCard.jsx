import { useTranslation } from 'react-i18next'
import { ShieldCheck } from 'lucide-react'
import Button from '../Button'
import { StatusBadge } from '../Badge'
import { fmtBDT, fmtNum, pick } from '../../lib/format'

// What the chat is about (a listing or an order) and the one safety rule: pay only through the app.
export default function TopicCard({ product: p, order: o, role }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const link = o
    ? (role === 'business' ? `/business/orders/${o.id}` : '/farmer/orders')
    : p && (role === 'business' ? `/business/products/${p.id}` : '/farmer/products')
  return (
    <div className="space-y-2 border-b border-slate-200 bg-white/95 px-3 py-2">
      {(o || p) && (
        <div className="flex items-center gap-3">
          <span className="text-3xl" aria-hidden>{o?.emoji ?? p.emoji}</span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-900">
              {o ? pick(o, lang, 'productName') : pick(p, lang)}
            </p>
            {o
              ? <p className="flex flex-wrap items-center gap-x-2 text-xs text-slate-600"><StatusBadge status={o.status} />{fmtNum(o.quantityKg, lang)} {t('units.kg')} · {fmtBDT(o.total, lang)}</p>
              : <p className="truncate text-xs text-slate-500">{t('chat.perKgStock', { price: fmtBDT(p.pricePerKg, lang), qty: fmtNum(p.quantityKg, lang) })}</p>}
          </div>
          <Button variant="outline" to={link} className="shrink-0 px-3">{t(o ? 'chat.viewOrder' : 'chat.viewListing')}</Button>
        </div>
      )}
      <p className="flex items-start gap-1.5 text-xs text-slate-600">
        <ShieldCheck className="h-4 w-4 shrink-0 text-brand-600" aria-hidden />{t('chat.safety')}
      </p>
    </div>
  )
}
