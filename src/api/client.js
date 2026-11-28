// Simulated network latency. Phase 2: replace with a fetch wrapper (base URL, auth header, error handling).
import { useAuthStore } from '../store/useAuthStore'

export const delay = (ms = 600) => new Promise((resolve) => setTimeout(resolve, ms))

// Phase 2: the backend derives the user from the auth token instead.
export const currentUser = () => useAuthStore.getState().user
