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
import ComingSoon from '../pages/ComingSoon'
import NotFound from '../pages/NotFound'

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
        { path: 'weather', element: soon('nav.weather') },
        { path: 'prices', element: soon('nav.prices') },
        { path: 'products/new', element: soon('nav.addProduct') },
        { path: 'products', element: soon('nav.myProducts') },
        { path: 'orders', element: soon('nav.orders') },
      ],
    }],
  },
  {
    path: '/business',
    element: <ProtectedRoute role="business" />,
    children: [{
      element: <BusinessLayout />,
      children: [
        { index: true, element: soon('nav.browse') },
        { path: 'products/:id', element: soon('nav.browse') },
        { path: 'checkout/:productId', element: soon('nav.browse') },
        { path: 'orders', element: soon('nav.orders') },
        { path: 'orders/:id', element: soon('nav.orders') },
        { path: 'insights', element: soon('nav.insights') },
      ],
    }],
  },
  {
    path: '/admin',
    element: <ProtectedRoute role="admin" />,
    children: [{
      element: <AdminLayout />,
      children: [
        { index: true, element: soon('nav.overview') },
        { path: 'users', element: soon('nav.users') },
        { path: 'orders', element: soon('nav.orders') },
        { path: 'disputes', element: soon('nav.disputes') },
        { path: 'intelligence', element: soon('nav.intelligence') },
      ],
    }],
  },
  { path: '*', element: <NotFound /> },
])

export default router
