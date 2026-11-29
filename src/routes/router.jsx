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
import { PageSpinner } from '../components/Spinner'
import ComingSoon from '../pages/ComingSoon'
import NotFound from '../pages/NotFound'

// Recharts is heavy, so every chart page loads on demand.
const lazyPage = (loader) => { const Page = lazy(loader); return <Suspense fallback={<PageSpinner />}><Page /></Suspense> }
const prices = lazyPage(() => import('../pages/farmer/Prices'))
const insights = lazyPage(() => import('../pages/business/Insights'))
const overview = lazyPage(() => import('../pages/admin/Overview'))
const intelligence = lazyPage(() => import('../pages/admin/Intelligence'))

// Screens not built yet render ComingSoon; later phases swap in the real page component.
const soon = (titleKey) => <ComingSoon titleKey={titleKey} />

const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      { path: '/', element: <Landing /> },
      { path: '/login', element: <Login /> },
    ],
  },
  {
    path: '/farmer',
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
        { path: 'orders', element: <FarmerOrders /> },
      ],
    }],
  },
  {
    path: '/business',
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
      ],
    }],
  },
  {
    path: '/admin',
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
