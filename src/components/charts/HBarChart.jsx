import { useTranslation } from 'react-i18next'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { fmtBDT, fmtCompact } from '../../lib/format'

const axis = { fontSize: 12, fill: '#64748b' }

// Horizontal bars. data: [{ label, value }]. valueLabel names the series in the tooltip.
export default function HBarChart({ data, valueLabel, color = '#16a34a' }) {
  const { i18n } = useTranslation()
  const lang = i18n.language
  return (
    <div className="w-full" style={{ height: Math.max(180, data.length * 52 + 30) }} dir="ltr">
      <ResponsiveContainer>
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, bottom: 0, left: 0 }}>
          <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" horizontal={false} />
          <XAxis type="number" tickFormatter={(v) => fmtCompact(v, lang)} tick={axis} tickLine={false} axisLine={{ stroke: '#cbd5e1' }} />
          <YAxis type="category" dataKey="label" width={96} tick={axis} tickLine={false} axisLine={false} />
          <Tooltip cursor={{ fill: '#f1f5f9' }} formatter={(v) => [fmtBDT(v, lang), valueLabel]} />
          <Bar dataKey="value" fill={color} radius={[0, 6, 6, 0]} barSize={24} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
