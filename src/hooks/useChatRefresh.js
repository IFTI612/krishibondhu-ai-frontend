import { useCallback } from 'react'
import { useQueryClient } from '@tanstack/react-query'

// After sending or answering in a chat: refresh the open thread, the inbox and the unread badge.
export default function useChatRefresh() {
  const queryClient = useQueryClient()
  return useCallback(() => {
    ;['conversation', 'conversations', 'unread', 'orders'].forEach((key) => queryClient.invalidateQueries({ queryKey: [key] }))
  }, [queryClient])
}
