// Simulated network latency. Phase 2: replace with a fetch wrapper (base URL, auth header, error handling).
import { useAuthStore } from '../store/useAuthStore'
import { resetDb } from './mockStore'

export const delay = (ms = 600) => new Promise((resolve) => setTimeout(resolve, ms))

// Phase 2: the backend derives the user from the auth token instead.
export const currentUser = () => useAuthStore.getState().user

// Demo helper: wipe the mock database and the fake session so the golden path can be run again from the seed data.
export function resetDemo() {
  resetDb()
  useAuthStore.getState().logout()
}
