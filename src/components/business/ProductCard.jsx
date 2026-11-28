import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { BadgeCheck, CalendarDays, MapPin } from 'lucide-react'
import Card from '../Card'
import Badge from '../Badge'
import ProductImage from '../ProductImage'
import { fmtBDT, fmtDate, fmtNum, pick } from '../../lib/format'

export default function ProductCard({ product: p }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  return (
    <Card padding="p-0" hover className="h-full overflow-hidden">
      <Link to={`/business/products/${p.id}`} className="flex h-full flex-col">
        <ProductImage product={p} className="h-40 w-full" rounded="rounded-none" emojiSize="text-6xl" />
        <div className="flex flex-1 flex-col gap-2 p-4">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-lg font-bold text-slate-900">{pick(p, lang)}</h3>
            <Badge variant="blue">{t(`product.grade${p.quality}`)}</Badge>
          </div>
          <p className="text-2xl font-extrabold text-brand-800">{fmtBDT(p.pricePerKg, lang)}<span className="text-sm font-medium text-slate-500"> / {t('units.kg')}</span></p>
          <p className="text-sm text-slate-600">{t('product.available', { qty: fmtNum(p.quantityKg, lang) })}</p>
          <p className="flex items-center gap-1.5 text-sm text-slate-500"><MapPin className="h-4 w-4 shrink-0" aria-hidden />{t(`districts.${p.district}`)}</p>
          <p className="flex items-center gap-1.5 text-sm text-slate-500"><CalendarDays className="h-4 w-4 shrink-0" aria-hidden />{t('product.harvested', { date: fmtDate(p.harvestDate, lang) })}</p>
          {p.farmer && (
            <p className="mt-auto flex items-center gap-1.5 border-t border-slate-100 pt-3 text-sm text-slate-700">
              {p.farmer.verified && <BadgeCheck className="h-4 w-4 shrink-0 text-brand-600" aria-label={t('detail.verified')} />}
              <span className="truncate">{pick(p.farmer, lang)}</span>
            </p>
          )}
        </div>
      </Link>
    </Card>
  )
}
