import { useQuery } from '@tanstack/react-query'
import { useAuthStore } from '../store/useAuthStore'
import { getUnreadCount } from '../api/messages'

// Unread chat messages for the nav badge and the dashboard alert. Phase 2: pushed over the WebSocket instead.
export default function useUnreadCount() {
  const user = useAuthStore((s) => s.user)
  const enabled = ['farmer', 'business'].includes(user?.role)
  const query = useQuery({ queryKey: ['unread', user?.id], queryFn: getUnreadCount, enabled, refetchInterval: 8000 })
  return enabled ? query.data ?? 0 : 0
}
