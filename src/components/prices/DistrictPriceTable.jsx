import { useTranslation } from 'react-i18next'
import Card from '../Card'
import Badge from '../Badge'
import { fmtBDT, fmtNum } from '../../lib/format'
import { cn } from '../../lib/cn'

export default function DistrictPriceTable({ rows, today }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const sorted = [...rows].sort((a, b) => b.price - a.price)
  return (
    <Card padding="p-0" className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-start text-sm">
          <caption className="sr-only">{t('prices.byDistrict')}</caption>
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th scope="col" className="px-4 py-3 text-start font-medium">{t('prices.district')}</th>
              <th scope="col" className="px-4 py-3 text-end font-medium">{t('prices.price')}</th>
              <th scope="col" className="px-4 py-3 text-end font-medium">{t('prices.vsAvg')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sorted.map((r, i) => {
              const diff = Math.round(((r.price - today) / today) * 1000) / 10
              return (
                <tr key={r.district}>
                  <th scope="row" className="px-4 py-3 text-start font-semibold text-slate-900">
                    {t(`districts.${r.district}`)}
                    {i === 0 && <Badge variant="green" className="ms-2">{t('prices.highest')}</Badge>}
                    {i === sorted.length - 1 && <Badge variant="neutral" className="ms-2">{t('prices.lowest')}</Badge>}
                  </th>
                  <td className="px-4 py-3 text-end font-bold text-slate-900">{fmtBDT(r.price, lang)}</td>
                  <td className={cn('px-4 py-3 text-end font-semibold', diff >= 0 ? 'text-brand-700' : 'text-red-600')}>
                    {diff > 0 ? '+' : ''}{fmtNum(diff, lang, { maximumFractionDigits: 1 })}%
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </Card>
  )
}
