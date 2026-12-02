import { createBrowserRouter } from 'react-router-dom'
import PublicLayout from '../layouts/PublicLayout'
import FarmerLayout from '../layouts/FarmerLayout'
import BusinessLayout from '../layouts/BusinessLayout'
import AdminLayout from '../layouts/AdminLayout'
import ProtectedRoute from './ProtectedRoute'
import Landing from '../pages/public/Landing'
import Login from '../pages/public/Login'
import Dashboard from '../pages/farmer/Dashboard'
import DiseaseDetection from '../pages/farmer/DiseaseDetection'
import { lazy, Suspense } from 'react'
import Weather from '../pages/farmer/Weather'
import AddProduct from '../pages/farmer/AddProduct'
import MyProducts from '../pages/farmer/MyProducts'
import Browse from '../pages/business/Browse'
import ProductDetail from '../pages/business/ProductDetail'
import Checkout from '../pages/business/Checkout'
import BusinessOrders from '../pages/business/Orders'
import OrderTracking from '../pages/business/OrderTracking'
import FarmerOrders from '../pages/farmer/Orders'
import AdminUsers from '../pages/admin/Users'
import AdminOrders from '../pages/admin/Orders'
import Disputes from '../pages/admin/Disputes'
import Credit from '../pages/farmer/Credit'
import BankLayout from '../layouts/BankLayout'
import BankApplications from '../pages/bank/Applications'
import BankFarmers from '../pages/bank/Farmers'
import { PageSpinner } from '../components/Spinner'
import RouteError from '../pages/RouteError'
import NotFound from '../pages/NotFound'
import Messages from '../pages/messages/Messages'

// An open chat fills the phone screen: the bottom tab bar and the demo ribbon step aside (see AppShell).
const chatRoutes = [
  { path: 'messages', element: <Messages /> },
  { path: 'messages/:id', element: <Messages />, handle: { immersive: true } },
]

// Recharts is heavy, so every chart page loads on demand.
const lazyPage = (loader) => { const Page = lazy(loader); return <Suspense fallback={<PageSpinner />}><Page /></Suspense> }
const prices = lazyPage(() => import('../pages/farmer/Prices'))
const insights = lazyPage(() => import('../pages/business/Insights'))
const overview = lazyPage(() => import('../pages/admin/Overview'))
const intelligence = lazyPage(() => import('../pages/admin/Intelligence'))

const router = createBrowserRouter([
  {
    errorElement: <RouteError />,
    element: <PublicLayout />,
    children: [
      { path: '/', element: <Landing /> },
      { path: '/login', element: <Login /> },
    ],
  },
  {
    path: '/farmer', errorElement: <RouteError />,
    element: <ProtectedRoute role="farmer" />,
    children: [{
      element: <FarmerLayout />,
      children: [
        { index: true, element: <Dashboard /> },
        { path: 'scan', element: <DiseaseDetection /> },
        { path: 'weather', element: <Weather /> },
        { path: 'prices', element: prices },
        { path: 'products/new', element: <AddProduct /> },
        { path: 'products', element: <MyProducts /> },
        { path: 'credit', element: <Credit /> },
        { path: 'orders', element: <FarmerOrders /> },
        ...chatRoutes,
      ],
    }],
  },
  {
    path: '/business', errorElement: <RouteError />,
    element: <ProtectedRoute role="business" />,
    children: [{
      element: <BusinessLayout />,
      children: [
        { index: true, element: <Browse /> },
        { path: 'products/:id', element: <ProductDetail /> },
        { path: 'checkout/:productId', element: <Checkout /> },
        { path: 'orders', element: <BusinessOrders /> },
        { path: 'orders/:id', element: <OrderTracking /> },
        { path: 'insights', element: insights },
        ...chatRoutes,
      ],
    }],
  },
  {
    path: '/bank', errorElement: <RouteError />,
    element: <ProtectedRoute role="bank" />,
    children: [{
      element: <BankLayout />,
      children: [
        { index: true, element: <BankApplications /> },
        { path: 'farmers', element: <BankFarmers /> },
      ],
    }],
  },
  {
    path: '/admin', errorElement: <RouteError />,
    element: <ProtectedRoute role="admin" />,
    children: [{
      element: <AdminLayout />,
      children: [
        { index: true, element: overview },
        { path: 'users', element: <AdminUsers /> },
        { path: 'orders', element: <AdminOrders /> },
        { path: 'disputes', element: <Disputes /> },
        { path: 'intelligence', element: intelligence },
      ],
    }],
  },
  { path: '*', element: <NotFound /> },
])

export default router
