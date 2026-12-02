// Chat storage internals of the mock backend, shared by messages.js, orders (order updates in the chat) and the
// sample-user simulation. Not called by pages. Phase 2 backend swap: this logic moves to the server.
import { db, MEDIA_PREFIX } from './mockStore'

let seq = 0
export const newId = (prefix) => `${prefix}-${Date.now().toString(36)}${(seq++).toString(36)}`
export const nowIso = () => new Date().toISOString()

export const userById = (id) => db.users.find((u) => u.id === id)
export const productById = (id) => db.products.find((p) => p.id === id)
export const findConversation = (id) => db.conversations.find((c) => c.id === id)
export const isParticipant = (c, userId) => c.farmerId === userId || c.buyerId === userId
export const otherId = (c, userId) => (c.farmerId === userId ? c.buyerId : c.farmerId)
export const productSnap = (p) => ({ id: p.id, name: p.name, nameBn: p.nameBn, emoji: p.emoji, crop: p.crop })

// Messages of one chat, oldest first (ISO timestamps sort as strings; the sort is stable for equal times).
export const messagesOf = (conversationId) =>
  db.messages.filter((m) => m.conversationId === conversationId).sort((a, b) => a.createdAt.localeCompare(b.createdAt))

// One chat per farmer–business pair, created the first time either side writes or an order is placed.
export function ensureConversation(farmerId, buyerId) {
  let c = db.conversations.find((x) => x.farmerId === farmerId && x.buyerId === buyerId)
  if (!c) {
    const now = nowIso()
    c = { id: newId('c'), farmerId, buyerId, productId: null, orderId: null, createdAt: now, updatedAt: now, lastRead: {} }
    db.conversations.unshift(c)
  }
  return c
}

// actorId = who caused the message (the sender, or whoever changed an order). It never counts as unread for them.
export function pushMessage(c, senderId, body, { at = nowIso(), actorId = senderId } = {}) {
  const m = { id: newId('m'), conversationId: c.id, senderId, actorId, createdAt: at, ...body }
  db.messages.push(m)
  if (at > c.updatedAt) c.updatedAt = at
  return m
}

export function unreadFor(c, userId) {
  const since = c.lastRead?.[userId] ?? ''
  return db.messages.filter((m) => m.conversationId === c.id && m.actorId !== userId && m.createdAt > since).length
}

// Only one offer per product is open at a time: a new offer or counter-offer replaces the earlier ones.
export function supersedeOffers(c, productId) {
  db.messages.forEach((m) => {
    if (m.conversationId === c.id && m.type === 'offer' && m.productId === productId && m.status === 'pending') m.status = 'countered'
  })
}

// Order updates appear in the farmer–buyer chat, so both sides follow every step in one familiar place.
export function postOrderEvent(order, event, actorId = null, at = nowIso()) {
  const c = ensureConversation(order.farmerId, order.buyerId)
  c.orderId = order.id
  c.productId = order.productId
  const snap = { id: order.id, productName: order.productName, productNameBn: order.productNameBn, emoji: order.emoji, quantityKg: order.quantityKg, total: order.total }
  return pushMessage(c, null, { type: 'system', event, order: snap }, { at, actorId })
}

// Photos and voice notes (data URLs here; Phase 2: uploaded to object storage and referenced by URL).
const media = new Map()
export function saveMedia(dataUrl) {
  const key = newId('media')
  media.set(key, dataUrl)
  try { sessionStorage.setItem(MEDIA_PREFIX + key, dataUrl) } catch { /* quota: keep it in memory for this tab */ }
  return key
}

export function loadMedia(key) {
  if (!key) return null
  if (!media.has(key)) {
    try {
      const value = sessionStorage.getItem(MEDIA_PREFIX + key)
      if (value) media.set(key, value)
    } catch { /* ignore */ }
  }
  return media.get(key) ?? null
}
