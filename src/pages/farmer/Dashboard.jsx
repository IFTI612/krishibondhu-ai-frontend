import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import { LineChart, PlusCircle, ScanLine } from 'lucide-react'
import { AIBadge } from '../../components/Badge'
import WeatherSnippet from '../../components/farmer/WeatherSnippet'
import EarningsCard from '../../components/farmer/EarningsCard'
import ActiveOrdersCard from '../../components/farmer/ActiveOrdersCard'
import AlertsCard from '../../components/farmer/AlertsCard'
import CreditTeaser from '../../components/farmer/CreditTeaser'
import { useAuthStore } from '../../store/useAuthStore'
import { getWeather } from '../../api/weather'
import { getOrders } from '../../api/orders'
import { getPrices } from '../../api/prices'
import { getCreditScore } from '../../api/credit'
import { pick } from '../../lib/format'

const ACTIONS = [
  { to: '/farmer/scan', icon: ScanLine, key: 'scanCrop', ai: true, tone: 'bg-ai-600 text-white' },
  { to: '/farmer/products/new', icon: PlusCircle, key: 'addProduct', tone: 'bg-brand-700 text-white' },
  { to: '/farmer/prices', icon: LineChart, key: 'viewPrices', tone: 'bg-accent-500 text-white' },
]

export default function Dashboard() {
  const { t, i18n } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const weather = useQuery({ queryKey: ['weather', user.district], queryFn: () => getWeather(user.district) })
  const orders = useQuery({ queryKey: ['orders', 'farmer', user.id], queryFn: () => getOrders({ role: 'farmer' }) })
  const prices = useQuery({ queryKey: ['prices', 'potato'], queryFn: () => getPrices('potato') })
  const credit = useQuery({ queryKey: ['creditScore', user.id], queryFn: () => getCreditScore() })

  const hour = new Date().getHours()
  const greet = hour < 12 ? 'greetMorning' : hour < 17 ? 'greetAfternoon' : 'greetEvening'

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold text-brand-900 sm:text-3xl">{t(`dashboard.${greet}`, { name: pick(user, i18n.language) })}</h1>
        <p className="mt-1 text-slate-600">{t('dashboard.sub')}</p>
      </header>

      {/* grid-cols-1 (minmax(0, 1fr)) keeps long text from widening the page on phones */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2"><WeatherSnippet query={weather} /></div>
        <EarningsCard query={orders} />
      </div>

      <section aria-labelledby="quick-actions">
        <h2 id="quick-actions" className="mb-3 text-lg font-bold text-slate-900">{t('dashboard.quickActions')}</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {ACTIONS.map(({ to, icon: Icon, key, ai, tone }) => (
            <Link key={key} to={to} className="flex min-h-20 items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
              <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${tone}`}><Icon className="h-6 w-6" aria-hidden /></span>
              <span className="min-w-0">
                <span className="flex items-center gap-2 font-bold text-slate-900">{t(`dashboard.${key}`)}{ai && <AIBadge />}</span>
                <span className="block text-sm text-slate-500">{t(`dashboard.${key}Desc`)}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2"><ActiveOrdersCard query={orders} /></div>
        <div className="space-y-4">
          <CreditTeaser query={credit} />
          <AlertsCard orders={orders} weather={weather} prices={prices} />
        </div>
      </div>
    </div>
  )
}
