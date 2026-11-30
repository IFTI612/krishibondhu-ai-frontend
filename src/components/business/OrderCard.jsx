import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ShieldCheck } from 'lucide-react'
import Card from '../Card'
import Badge, { StatusBadge } from '../Badge'
import { fmtBDT, fmtDate, fmtNum, pick } from '../../lib/format'

const ESCROW_VARIANT = { none: 'neutral', held: 'blue', released: 'green', refunded: 'amber' }

// Shared by the business and farmer order lists. `actions` is a node of buttons rendered at the bottom.
export default function OrderCard({ order: o, perspective = 'business', to, actions, footer }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const other = perspective === 'business' ? o.farmer : o.buyer
  const body = (
    <div className="flex flex-wrap items-start gap-x-3 gap-y-2">
      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-3xl" aria-hidden>{o.emoji}</span>
      <div className="min-w-0 flex-1 basis-40">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h2 className="text-lg font-bold text-slate-900">{pick({ name: o.productName, nameBn: o.productNameBn }, lang)}</h2>
          <StatusBadge status={o.status} />
        </div>
        <p className="text-sm text-slate-600">{t('orders.qtyAt', { qty: fmtNum(o.quantityKg, lang), price: fmtBDT(o.pricePerKg, lang) })}</p>
        <p className="truncate text-sm text-slate-500">{t(perspective === 'business' ? 'orders.farmer' : 'orders.buyer')}: {other && pick(other, lang)} · {t('orders.placed', { date: fmtDate(o.createdAt, lang) })}</p>
      </div>
      <div className="flex w-full shrink-0 items-center justify-between gap-2 sm:block sm:w-auto sm:text-end">
        <p className="text-xl font-extrabold text-slate-900">{fmtBDT(o.total, lang)}</p>
        <Badge variant={ESCROW_VARIANT[o.escrow]} icon={o.escrow === 'held' ? ShieldCheck : undefined} className="sm:mt-1">{t(`escrow.${o.escrow}`)}</Badge>
      </div>
    </div>
  )
  return (
    <Card className="space-y-4">
      {to ? <Link to={to} className="block rounded-lg hover:opacity-90">{body}</Link> : body}
      {actions && <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">{actions}</div>}
      {footer}
    </Card>
  )
}
