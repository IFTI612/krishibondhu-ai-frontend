import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Bell, CloudRain, Inbox, MessageCircle, TrendingDown, TrendingUp } from 'lucide-react'
import Card from '../Card'
import { Skeleton } from '../Spinner'
import useUnreadCount from '../../hooks/useUnreadCount'
import { adviceText } from '../../lib/advice'
import { fmtNum } from '../../lib/format'

// Builds alerts from whatever data has loaded: unread buyer messages, price move, weather advice, pending order requests.
export default function AlertsCard({ orders, weather, prices }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const unread = useUnreadCount()
  if (orders.isLoading || weather.isLoading || prices.isLoading) return <Card><Skeleton className="h-32" /></Card>

  const alerts = []
  if (unread > 0) {
    alerts.push({ id: 'messages', to: '/farmer/messages', icon: MessageCircle, tone: 'text-brand-700 bg-brand-50', text: t('dashboard.newMessages', { count: unread, n: fmtNum(unread, lang) }) })
  }
  if (prices.data && Math.abs(prices.data.changePct) >= 3) {
    const up = prices.data.changePct > 0
    alerts.push({
      id: 'price', to: '/farmer/prices', icon: up ? TrendingUp : TrendingDown, tone: up ? 'text-brand-700 bg-brand-50' : 'text-red-600 bg-red-50',
      text: t(up ? 'dashboard.priceUp' : 'dashboard.priceDown', { crop: t(`crops.${prices.data.crop}`), pct: fmtNum(Math.abs(prices.data.changePct), lang) }),
    })
  }
  if (weather.data?.advice[0]) {
    alerts.push({ id: 'weather', to: '/farmer/weather', icon: CloudRain, tone: 'text-sky-700 bg-sky-50', text: adviceText(t, lang, weather.data.advice[0]) })
  }
  const pending = orders.data?.filter((o) => o.status === 'requested').length ?? 0
  if (pending > 0) {
    alerts.push({ id: 'orders', to: '/farmer/orders', icon: Inbox, tone: 'text-accent-700 bg-accent-50', text: t('dashboard.pendingRequests', { count: pending, n: fmtNum(pending, lang) }) })
  }

  return (
    <Card>
      <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-slate-900"><Bell className="h-5 w-5 text-accent-600" aria-hidden />{t('dashboard.alerts')}</h2>
      {alerts.length === 0 ? (
        <p className="text-sm text-slate-500">{t('dashboard.noAlerts')}</p>
      ) : (
        <ul className="space-y-2">
          {alerts.map(({ id, to, icon: Icon, tone, text }) => (
            <li key={id}>
              <Link to={to} className="flex min-h-12 items-start gap-3 rounded-xl p-2 hover:bg-slate-50">
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${tone}`}><Icon className="h-5 w-5" aria-hidden /></span>
                <span className="pt-1.5 text-sm text-slate-700">{text}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
