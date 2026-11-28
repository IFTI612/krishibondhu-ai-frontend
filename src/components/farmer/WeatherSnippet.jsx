import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowRight } from 'lucide-react'
import Card from '../Card'
import QueryBoundary from '../QueryBoundary'
import WeatherIcon from '../WeatherIcon'
import { Skeleton } from '../Spinner'
import { adviceText } from '../../lib/advice'
import { fmtNum } from '../../lib/format'

export default function WeatherSnippet({ query }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  return (
    <Card className="h-full">
      <QueryBoundary query={query} loading={<Skeleton className="h-40" />}>
        {(w) => {
          const today = w.days[0]
          const top = w.advice[0]
          return (
            <div className="flex h-full flex-col gap-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-slate-500">{t('dashboard.weatherTitle')} · {t(`districts.${w.district}`)}</p>
                  <p className="mt-1 text-4xl font-extrabold text-slate-900">{fmtNum(today.tempMax, lang)}°<span className="text-xl font-semibold text-slate-400"> / {fmtNum(today.tempMin, lang)}°</span></p>
                  <p className="mt-1 text-sm text-slate-600">{t(`weather.cond.${today.condition}`)} · {t('dashboard.rainChance', { pct: fmtNum(today.rainChance, lang) })}</p>
                </div>
                <WeatherIcon condition={today.condition} className="h-14 w-14 shrink-0" />
              </div>
              {top && <p className="rounded-xl bg-accent-50 px-3 py-2 text-sm text-accent-800">{adviceText(t, lang, top)}</p>}
              <Link to="/farmer/weather" className="mt-auto inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-brand-700 hover:underline">
                {t('dashboard.fullForecast')} <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
              </Link>
            </div>
          )
        }}
      </QueryBoundary>
    </Card>
  )
}
