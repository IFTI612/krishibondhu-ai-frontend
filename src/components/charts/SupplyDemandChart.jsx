import { useTranslation } from 'react-i18next'
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { fmtNum } from '../../lib/format'

const axis = { fontSize: 12, fill: '#64748b' }

export default function SupplyDemandChart({ data }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const rows = data.map((d) => ({ ...d, label: t(`crops.${d.crop}`) }))
  return (
    <div className="h-80 w-full" dir="ltr">
      <ResponsiveContainer>
        <BarChart data={rows} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="label" tick={axis} tickLine={false} axisLine={{ stroke: '#cbd5e1' }} />
          <YAxis tickFormatter={(v) => fmtNum(v, lang)} width={48} tick={axis} tickLine={false} axisLine={false} />
          <Tooltip cursor={{ fill: '#f1f5f9' }} formatter={(v, name) => [fmtNum(v, lang), name]} />
          <Legend />
          <Bar dataKey="supply" name={t('intel.supply')} fill="#16a34a" radius={[6, 6, 0, 0]} />
          <Bar dataKey="demand" name={t('intel.demand')} fill="#f59e0b" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
