import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Badge from '../Badge'
import { BANDS, MAX_POINTS } from '../../api/credit'
import { BAND_COLOR, BAND_VARIANT } from '../../lib/credit'
import { fmtNum } from '../../lib/format'

export function BandBadge({ band, className }) {
  const { t } = useTranslation()
  return <Badge variant={BAND_VARIANT[band]} className={className}>{t(`credit.bands.${band}`)}</Badge>
}

// Ring gauge that fills up to the score.
export default function ScoreGauge({ total, band, size = 176 }) {
  const { t, i18n } = useTranslation()
  const [value, setValue] = useState(0)
  useEffect(() => {
    const id = requestAnimationFrame(() => setValue(total))
    return () => cancelAnimationFrame(id)
  }, [total])
  const r = 70
  const c = 2 * Math.PI * r
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={`${fmtNum(total, i18n.language)} ${t('credit.points')}, ${t(`credit.bands.${band}`)}`}>
      <svg viewBox="0 0 176 176" className="h-full w-full -rotate-90">
        <circle cx="88" cy="88" r={r} fill="none" stroke="#e2e8f0" strokeWidth="14" />
        <circle cx="88" cy="88" r={r} fill="none" stroke={BAND_COLOR[band]} strokeWidth="14" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - value / MAX_POINTS)} style={{ transition: 'stroke-dashoffset 1.2s ease-out' }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-4xl font-extrabold text-slate-900">{fmtNum(total, i18n.language)}</span>
        <span className="text-xs text-slate-500">{t('credit.outOf', { max: fmtNum(MAX_POINTS, i18n.language) })}</span>
      </div>
    </div>
  )
}

// Five coloured segments (one per band) with a marker at the current score.
export function BandScale({ total, band }) {
  const { t } = useTranslation()
  const spans = BANDS.map((b, i) => ({ ...b, width: ((BANDS[i + 1]?.min ?? MAX_POINTS) - b.min) / MAX_POINTS * 100 }))
  return (
    <div>
      <div className="relative">
        <div className="flex h-3 overflow-hidden rounded-full">
          {spans.map((s) => <span key={s.key} style={{ width: `${s.width}%`, background: BAND_COLOR[s.key], opacity: s.key === band ? 1 : 0.35 }} />)}
        </div>
        <span className="absolute -top-1 h-5 w-1.5 -translate-x-1/2 rounded-full bg-slate-900 ring-2 ring-white" style={{ left: `${(total / MAX_POINTS) * 100}%` }} aria-hidden />
      </div>
      <div className="mt-2 flex text-[11px] text-slate-500">
        {spans.map((s) => <span key={s.key} style={{ width: `${s.width}%` }} className="truncate text-center">{t(`credit.bands.${s.key}`)}</span>)}
      </div>
    </div>
  )
}
