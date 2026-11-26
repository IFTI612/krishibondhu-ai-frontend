import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '../store/useAuthStore'
import { ROLE_HOME } from '../layouts/navConfig'

// Not logged in -> /login. Wrong role -> that user's own dashboard.
export default function ProtectedRoute({ role }) {
  const user = useAuthStore((s) => s.user)
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== role) return <Navigate to={ROLE_HOME[user.role]} replace />
  return <Outlet />
}
