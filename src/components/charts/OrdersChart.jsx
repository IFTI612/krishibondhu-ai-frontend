import { useTranslation } from 'react-i18next'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { fmtDate, fmtNum, fmtShortDate } from '../../lib/format'

const axis = { fontSize: 12, fill: '#64748b' }

export default function OrdersChart({ data }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  return (
    <div className="h-64 w-full" dir="ltr">
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id="ordersFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#16a34a" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#16a34a" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="date" tickFormatter={(d) => fmtShortDate(d, lang)} minTickGap={24} tick={axis} tickLine={false} axisLine={{ stroke: '#cbd5e1' }} />
          <YAxis allowDecimals={false} tickFormatter={(v) => fmtNum(v, lang)} width={32} tick={axis} tickLine={false} axisLine={false} />
          <Tooltip labelFormatter={(d) => fmtDate(d, lang)} formatter={(v) => [fmtNum(v, lang), t('admin.ordersLabel')]} />
          <Area type="monotone" dataKey="orders" stroke="#15803d" strokeWidth={2.5} fill="url(#ordersFill)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
