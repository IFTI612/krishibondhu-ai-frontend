// Shared in-memory "database" for the mock API. Every role reads and writes the SAME objects, so a change
// made by a farmer is visible to the business and admin in the same session.
// Persisted to sessionStorage: survives a page refresh, resets when the tab is closed.
// Phase 2 backend swap: delete this file; api functions call fetch() instead.
import users from '../mocks/users'
import products from '../mocks/products'
import orders, { disputes } from '../mocks/orders'
import { seedScans } from '../mocks/diseases'
import loans from '../mocks/loans'

const KEY = 'kb-db-v2'

function load() {
  try {
    const raw = sessionStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export const db = load() ?? structuredClone({ users, products, orders, disputes, scans: seedScans, loans })

export function persist() {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(db))
  } catch {
    /* storage full or unavailable: keep working in memory */
  }
}

export function resetDb() {
  try { sessionStorage.removeItem(KEY) } catch { /* ignore */ }
}
