import { useTranslation } from 'react-i18next'
import Card from '../Card'
import { fmtNum } from '../../lib/format'

// Heatmap-style table: each cell is shaded by where its price sits within that crop's range.
export default function RegionalPriceTable({ rows }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const districts = Object.keys(rows[0].prices)
  return (
    <Card padding="p-0" className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[40rem] text-sm">
          <caption className="sr-only">{t('intel.regional')}</caption>
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th scope="col" className="px-4 py-3 text-start font-medium">{t('intel.crop')}</th>
              {districts.map((d) => <th key={d} scope="col" className="px-3 py-3 text-center font-medium">{t(`districts.${d}`)}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const values = Object.values(r.prices)
              const min = Math.min(...values)
              const max = Math.max(...values)
              return (
                <tr key={r.crop} className="border-t border-slate-100">
                  <th scope="row" className="px-4 py-2 text-start font-semibold text-slate-900">{t(`crops.${r.crop}`)}</th>
                  {districts.map((d) => {
                    const pct = max === min ? 0 : ((r.prices[d] - min) / (max - min)) * 100
                    return (
                      <td key={d} className="px-1 py-1 text-center">
                        <span className="block rounded-lg px-2 py-2 font-semibold text-slate-900" style={{ background: `color-mix(in srgb, #fcd34d ${pct}%, #dcfce7)` }}>
                          {fmtNum(r.prices[d], lang, { maximumFractionDigits: 1 })}
                        </span>
                      </td>
                    )
                  })}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <div className="flex items-center gap-3 border-t border-slate-100 px-4 py-3 text-xs text-slate-500">
        <span>{t('intel.lower')}</span>
        <span className="h-2.5 w-32 rounded-full" style={{ background: 'linear-gradient(to right, #dcfce7, #fcd34d)' }} aria-hidden />
        <span>{t('intel.higher')}</span>
      </div>
    </Card>
  )
}
