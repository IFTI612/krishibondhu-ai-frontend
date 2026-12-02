// Phase 2: POST /api/auth/login
import { delay } from './client'
import { db } from './mockStore'

export async function login(role) {
  await delay(500)
  const user = db.users.find((u) => u.role === role)
  if (!user) throw new Error(`No demo user for role: ${role}`)
  return { ...user }
}
