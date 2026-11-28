import { useTranslation } from 'react-i18next'
import { Droplets, Wind } from 'lucide-react'
import Card from '../Card'
import WeatherIcon from '../WeatherIcon'
import { fmtDay, fmtNum, fmtShortDate } from '../../lib/format'
import { cn } from '../../lib/cn'

export default function DayCard({ day, today = false }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  return (
    <Card padding="p-4" className={cn('flex flex-col items-center gap-2 text-center', today && 'border-brand-600 bg-brand-50')}>
      <p className="font-bold text-slate-900">{today ? t('weather.today') : fmtDay(day.date, lang)}</p>
      <p className="text-xs text-slate-500">{fmtShortDate(day.date, lang)}</p>
      <WeatherIcon condition={day.condition} className="h-10 w-10" />
      <p className="text-sm text-slate-600">{t(`weather.cond.${day.condition}`)}</p>
      <p className="text-xl font-extrabold text-slate-900">
        {fmtNum(day.tempMax, lang)}°<span className="text-sm font-semibold text-slate-400"> / {fmtNum(day.tempMin, lang)}°</span>
      </p>
      <dl className="mt-1 w-full space-y-1 border-t border-slate-200/80 pt-2 text-xs text-slate-600">
        <div className="flex items-center justify-between gap-2">
          <dt className="flex items-center gap-1"><Droplets className="h-3.5 w-3.5 text-sky-600" aria-hidden />{t('weather.rain')}</dt>
          <dd className="font-semibold">{fmtNum(day.rainChance, lang)}%</dd>
        </div>
        <div className="flex items-center justify-between gap-2">
          <dt>{t('weather.humidity')}</dt>
          <dd className="font-semibold">{fmtNum(day.humidity, lang)}%</dd>
        </div>
        <div className="flex items-center justify-between gap-2">
          <dt className="flex items-center gap-1"><Wind className="h-3.5 w-3.5 text-slate-500" aria-hidden />{t('weather.wind')}</dt>
          <dd className="font-semibold">{fmtNum(day.wind, lang)} {t('units.kmh')}</dd>
        </div>
      </dl>
    </Card>
  )
}
