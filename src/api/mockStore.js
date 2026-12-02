// Prototype only: the sample data behind the mock API, kept in the browser. There is no server and no
// database. Every role reads and writes the SAME objects, so a change made by a farmer is visible to the business
// and admin in the same session. Saved to sessionStorage: survives a page refresh, resets when the tab is closed.
// With a real backend, delete this file: api functions call fetch() instead (see docs/backend-integration.md).
import users from '../mocks/users'
import products from '../mocks/products'
import orders, { disputes } from '../mocks/orders'
import { seedScans } from '../mocks/diseases'
import loans from '../mocks/loans'
import messages, { conversations } from '../mocks/messages'

const KEY = 'kb-db-v2'
// Chat photos and voice notes are stored under their own keys, outside the main blob, so a few large recordings
// can never fill the storage quota and stop the rest of the demo from being saved.
export const MEDIA_PREFIX = 'kb-media-'

const seed = () => structuredClone({ users, products, orders, disputes, scans: seedScans, loans, conversations, messages, pendingReplies: [] })

function load() {
  try {
    const raw = sessionStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

// A tab saved before a collection existed (for example before messaging was added) gets it from the seed data,
// so an open demo tab never crashes after an update.
export function withDefaults(stored, fresh = seed()) {
  for (const key of Object.keys(fresh)) if (!(key in stored)) stored[key] = fresh[key]
  return stored
}

const stored = load()
export const db = stored ? withDefaults(stored) : seed()

export function persist() {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(db))
  } catch {
    /* storage full or unavailable: keep working in memory */
  }
}

export function resetDb() {
  try {
    sessionStorage.removeItem(KEY)
    for (let i = sessionStorage.length - 1; i >= 0; i--) {
      const key = sessionStorage.key(i)
      if (key?.startsWith(MEDIA_PREFIX)) sessionStorage.removeItem(key)
    }
  } catch { /* ignore */ }
}
