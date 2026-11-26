// Phase 2: POST /api/auth/login
import { delay } from './client'
import users from '../mocks/users'

let db = users.map((u) => ({ ...u }))

export async function login(role) {
  await delay(500)
  const user = db.find((u) => u.role === role)
  if (!user) throw new Error(`No demo user for role: ${role}`)
  return { ...user }
}
