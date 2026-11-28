import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { AlertTriangle, CheckCircle2 } from 'lucide-react'
import Card from '../../components/Card'
import Badge from '../../components/Badge'
import Field, { inputCls } from '../../components/Field'
import QueryBoundary from '../../components/QueryBoundary'
import { Skeleton } from '../../components/Spinner'
import DayCard from '../../components/weather/DayCard'
import { useAuthStore } from '../../store/useAuthStore'
import { getDistricts, getWeather } from '../../api/weather'
import { PRICE_CROPS } from '../../api/prices'
import { adviceText } from '../../lib/advice'
import { cn } from '../../lib/cn'

export default function Weather() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const user = useAuthStore((s) => s.user)
  const [district, setDistrict] = useState(user.district)
  const [crop, setCrop] = useState('all')
  const districts = useQuery({ queryKey: ['districts'], queryFn: getDistricts })
  const weather = useQuery({ queryKey: ['weather', district], queryFn: () => getWeather(district), placeholderData: keepPreviousData })

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold text-brand-900 sm:text-3xl">{t('weather.title')}</h1>
        <p className="mt-1 text-slate-600">{t('weather.subtitle')}</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="district" label={t('weather.district')}>
          <select id="district" className={inputCls} value={district} onChange={(e) => setDistrict(e.target.value)}>
            {(districts.data ?? [user.district]).map((d) => <option key={d} value={d}>{t(`districts.${d}`)}</option>)}
          </select>
        </Field>
        <Field id="crop" label={t('weather.crop')}>
          <select id="crop" className={inputCls} value={crop} onChange={(e) => setCrop(e.target.value)}>
            <option value="all">{t('weather.allCrops')}</option>
            {PRICE_CROPS.map((c) => <option key={c} value={c}>{t(`crops.${c}`)}</option>)}
          </select>
        </Field>
      </div>

      <QueryBoundary query={weather} loading={<div className="grid grid-cols-2 gap-3 lg:grid-cols-5">{[0, 1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-64" />)}</div>}>
        {(w) => {
          const advice = w.advice.filter((a) => !a.crops || crop === 'all' || a.crops.includes(crop))
          return (
            <>
              <section aria-labelledby="forecast">
                <h2 id="forecast" className="mb-3 text-lg font-bold text-slate-900">{t('weather.forecastTitle')}</h2>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                  {w.days.map((d, i) => <DayCard key={d.date} day={d} today={i === 0} />)}
                </div>
              </section>

              <section aria-labelledby="advice">
                <h2 id="advice" className="mb-3 text-lg font-bold text-slate-900">{t('weather.adviceTitle')}</h2>
                {advice.length === 0 ? (
                  <Card className="text-sm text-slate-500">{t('weather.noAdvice')}</Card>
                ) : (
                  <div className="grid gap-3 md:grid-cols-2">
                    {advice.map((a) => {
                      const good = a.severity === 'good'
                      const Icon = good ? CheckCircle2 : AlertTriangle
                      return (
                        <Card key={a.id} className={cn('flex items-start gap-3', good ? 'border-brand-200 bg-brand-50' : 'border-accent-400/60 bg-accent-50')}>
                          <Icon className={cn('mt-0.5 h-6 w-6 shrink-0', good ? 'text-brand-700' : 'text-accent-600')} aria-hidden />
                          <div className="space-y-2">
                            <p className="text-sm font-medium text-slate-800">{adviceText(t, lang, a)}</p>
                            {a.crops && <div className="flex flex-wrap gap-1.5">{a.crops.map((c) => <Badge key={c} variant="amber">{t(`crops.${c}`)}</Badge>)}</div>}
                          </div>
                        </Card>
                      )
                    })}
                  </div>
                )}
              </section>
            </>
          )
        }}
      </QueryBoundary>
    </div>
  )
}
