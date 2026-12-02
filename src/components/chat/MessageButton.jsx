import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useMutation } from '@tanstack/react-query'
import { MessageCircle } from 'lucide-react'
import Button from '../Button'
import { useToast } from '../Toast'
import { useAuthStore } from '../../store/useAuthStore'
import { startConversation } from '../../api/messages'

// Opens the chat with the other side, about a listing (productId) or an order (orderId).
export default function MessageButton({ otherId, productId, orderId, children, ...props }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const toast = useToast()
  const role = useAuthStore((s) => s.user?.role)
  const start = useMutation({
    mutationFn: () => startConversation({ otherId, productId, orderId }),
    onSuccess: ({ id }) => navigate(`/${role}/messages/${id}`),
    onError: () => toast.error(t('common.errorTitle')),
  })
  return (
    <Button icon={MessageCircle} variant="outline" loading={start.isPending} onClick={() => start.mutate()} {...props}>
      {children ?? t('chat.message')}
    </Button>
  )
}
