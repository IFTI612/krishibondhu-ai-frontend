import { BarChart3, Brain, Gauge, Landmark, ClipboardList, CloudSun, Gavel, LayoutDashboard, LineChart, Package, PlusCircle, ScanLine, Store, Users } from 'lucide-react'

export const ROLE_HOME = { farmer: '/farmer', business: '/business', bank: '/bank', admin: '/admin' }

// `label` is an i18n key. `ai` shows the AI badge. `primary` = a tab in the farmer mobile bottom bar.
export const farmerNav = [
  { to: '/farmer', end: true, icon: LayoutDashboard, label: 'nav.dashboard', primary: true },
  { to: '/farmer/scan', icon: ScanLine, label: 'nav.scan', ai: true, primary: true },
  { to: '/farmer/weather', icon: CloudSun, label: 'nav.weather' },
  { to: '/farmer/prices', icon: LineChart, label: 'nav.prices', ai: true },
  { to: '/farmer/products/new', icon: PlusCircle, label: 'nav.addProduct', primary: true },
  { to: '/farmer/products', end: true, icon: Package, label: 'nav.myProducts' },
  { to: '/farmer/credit', icon: Gauge, label: 'nav.credit' },
  { to: '/farmer/orders', icon: ClipboardList, label: 'nav.orders', primary: true },
]

export const businessNav = [
  { to: '/business', end: true, icon: Store, label: 'nav.browse' },
  { to: '/business/orders', icon: ClipboardList, label: 'nav.orders' },
  { to: '/business/insights', icon: BarChart3, label: 'nav.insights', ai: true },
]

export const adminNav = [
  { to: '/admin', end: true, icon: LayoutDashboard, label: 'nav.overview' },
  { to: '/admin/users', icon: Users, label: 'nav.users' },
  { to: '/admin/orders', icon: ClipboardList, label: 'nav.orders' },
  { to: '/admin/disputes', icon: Gavel, label: 'nav.disputes' },
  { to: '/admin/intelligence', icon: Brain, label: 'nav.intelligence', ai: true },
]

export const bankNav = [
  { to: '/bank', end: true, icon: Landmark, label: 'nav.applications' },
  { to: '/bank/farmers', icon: Users, label: 'nav.farmerScores' },
]
