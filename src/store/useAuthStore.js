import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// Fake session: the whole seeded demo user is stored, persisted to localStorage.
export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      login: (user) => set({ user }),
      logout: () => set({ user: null }),
    }),
    { name: 'kb-auth' },
  ),
)
