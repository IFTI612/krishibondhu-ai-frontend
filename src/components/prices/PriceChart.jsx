import { useTranslation } from 'react-i18next'
import { Area, CartesianGrid, ComposedChart, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { AIBadge } from '../Badge'
import { fmtBDT, fmtDate, fmtNum, fmtShortDate } from '../../lib/format'

function ChartTooltip({ active, payload, label, lang, t }) {
  if (!active || !payload?.length) return null
  const row = payload[0].payload
  const isForecast = row.forecast != null && row.price == null
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-lg">
      <p className="font-semibold text-slate-900">{fmtDate(label, lang)}</p>
      <p className={isForecast ? 'text-ai-700' : 'text-brand-700'}>
        {isForecast ? t('prices.forecast') : t('prices.history')}: <span className="font-bold">{fmtBDT(isForecast ? row.forecast : row.price, lang)}</span>
      </p>
      {isForecast && <p className="text-slate-500">{t('prices.band')}: {fmtBDT(row.band[0], lang)} - {fmtBDT(row.band[1], lang)}</p>}
    </div>
  )
}

// 30-day history (solid), 7-day AI forecast (dashed) and its confidence band (shaded).
export default function PriceChart({ history, forecast }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const last = history[history.length - 1]
  const data = [
    ...history.map((h) => ({ date: h.date, price: h.price })),
    ...forecast.map((f) => ({ date: f.date, forecast: f.price, band: [f.low, f.high] })),
  ]
  // Connect the dashed line to the last real price so the two lines meet.
  data[history.length - 1] = { ...data[history.length - 1], forecast: last.price, band: [last.price, last.price] }

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-600">
        <span className="flex items-center gap-2"><span className="h-0.5 w-6 bg-brand-600" aria-hidden />{t('prices.history')}</span>
        <span className="flex items-center gap-2"><span className="w-6 border-t-2 border-dashed border-ai-600" aria-hidden />{t('prices.forecast')} <AIBadge /></span>
        <span className="flex items-center gap-2"><span className="h-3 w-6 rounded-sm bg-ai-500/20" aria-hidden />{t('prices.band')}</span>
      </div>
      <div className="h-72 w-full sm:h-80" dir="ltr">
        <ResponsiveContainer>
          <ComposedChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="date" tickFormatter={(d) => fmtShortDate(d, lang)} minTickGap={28} tick={{ fontSize: 12, fill: '#64748b' }} tickLine={false} axisLine={{ stroke: '#cbd5e1' }} />
            <YAxis domain={['dataMin - 3', 'dataMax + 3']} tickFormatter={(v) => fmtNum(Math.round(v), lang)} width={44} tick={{ fontSize: 12, fill: '#64748b' }} tickLine={false} axisLine={false} />
            <Tooltip content={<ChartTooltip lang={lang} t={t} />} />
            <ReferenceLine x={last.date} stroke="#94a3b8" strokeDasharray="4 4" label={{ value: t('prices.todayMarker'), position: 'insideTopLeft', fontSize: 11, fill: '#64748b' }} />
            <Area dataKey="band" stroke="none" fill="#8b5cf6" fillOpacity={0.18} isAnimationActive={false} activeDot={false} />
            <Line dataKey="price" stroke="#15803d" strokeWidth={2.5} dot={false} activeDot={{ r: 5 }} connectNulls={false} />
            <Line dataKey="forecast" stroke="#7c3aed" strokeWidth={2.5} strokeDasharray="6 5" dot={false} activeDot={{ r: 5 }} connectNulls />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
