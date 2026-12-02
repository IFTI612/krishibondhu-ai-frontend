// Phase 2: GET /api/conversations, GET /api/conversations/:id, POST /api/conversations, POST /api/conversations/:id/messages,
//          POST /api/messages/:id/respond, POST /api/conversations/:id/read, GET /api/messages/unread-count,
//          GET /api/offers/:id, GET /api/orders/:id/conversation (admin dispute evidence).
// Phase 2 also replaces the polling in the pages with a WebSocket push.
// Phone numbers are never part of a chat response: deals and payments stay inside the app.
// Photos and voice notes go out as `media` (a data URL here; a storage URL in Phase 2).
import { delay, currentUser } from './client'
import { db, persist } from './mockStore'
import { QUICK } from '../lib/chat'
import {
  findConversation, isParticipant, otherId, userById, productById, productSnap, messagesOf, ensureConversation,
  pushMessage, unreadFor, supersedeOffers, saveMedia, loadMedia, nowIso,
} from './chatStore'
import { isSampleUser, scheduleReply, settleReplies, typingIn } from './autoReply'

const party = (id) => {
  const u = userById(id)
  return u && { id: u.id, name: u.name, nameBn: u.nameBn, role: u.role, district: u.district, avatar: u.avatar, verified: u.verified, trustScore: u.trustScore }
}

const productView = (id) => {
  const p = productById(id)
  return p && { ...productSnap(p), image: p.image, pricePerKg: p.pricePerKg, quantityKg: p.quantityKg, status: p.status, district: p.district, quality: p.quality }
}

function view(m, c, meId, { withMedia = true } = {}) {
  const v = { ...m, mine: m.senderId === meId }
  if (withMedia && m.mediaKey) v.media = loadMedia(m.mediaKey)
  if (v.mine) v.seen = (c.lastRead?.[otherId(c, meId)] ?? '') >= m.createdAt
  // Offers and requests carry the live listing too (stock, listed price, still on sale?).
  if (m.type === 'offer' || m.type === 'request') v.product = { ...m.product, ...productView(m.productId) }
  return v
}

function mine(conversationId) {
  const me = currentUser()
  const c = findConversation(conversationId)
  if (!me || !c || !isParticipant(c, me.id)) throw new Error('Conversation not found')
  c.lastRead ??= {}
  return { me, c }
}

export async function getConversations() {
  await delay(300)
  settleReplies()
  const me = currentUser()
  if (!me) throw new Error('Not signed in')
  return db.conversations
    .filter((c) => isParticipant(c, me.id))
    .map((c) => ({ c, list: messagesOf(c.id) }))
    .filter(({ list }) => list.length)
    .sort((a, b) => b.c.updatedAt.localeCompare(a.c.updatedAt))
    .map(({ c, list }) => ({
      id: c.id, other: party(otherId(c, me.id)), product: productView(c.productId) ?? null, updatedAt: c.updatedAt,
      last: view(list[list.length - 1], c, me.id, { withMedia: false }), unread: unreadFor(c, me.id), typing: typingIn(c.id),
    }))
}

export async function getConversation(id) {
  await delay(250)
  settleReplies()
  const { me, c } = mine(id)
  const o = c.orderId && db.orders.find((x) => x.id === c.orderId)
  return {
    id: c.id, me: me.id, role: me.role, other: party(otherId(c, me.id)), product: productView(c.productId) ?? null,
    order: o ? { id: o.id, status: o.status, escrow: o.escrow, quantityKg: o.quantityKg, total: o.total, productName: o.productName, productNameBn: o.productNameBn, emoji: o.emoji } : null,
    messages: messagesOf(c.id).map((m) => view(m, c, me.id)),
    unread: unreadFor(c, me.id), typing: typingIn(c.id),
  }
}

// Opens (or reuses) the one chat between a farmer and a business. orderId or productId sets what it is about.
export async function startConversation({ otherId: other, productId, orderId } = {}) {
  await delay(250)
  const me = currentUser()
  const them = userById(other)
  if (!me || !them || [me.role, them.role].sort().join() !== 'business,farmer') throw new Error('Chats are between a farmer and a business')
  const [farmerId, buyerId] = me.role === 'farmer' ? [me.id, them.id] : [them.id, me.id]
  const c = ensureConversation(farmerId, buyerId)
  const o = orderId && db.orders.find((x) => x.id === orderId && x.farmerId === farmerId && x.buyerId === buyerId)
  const p = productId && productById(productId)
  if (o) { c.orderId = o.id; c.productId = o.productId }
  else if (p?.farmerId === farmerId && c.productId !== p.id) { c.productId = p.id; c.orderId = null }
  persist()
  return { id: c.id }
}

// Checks and normalises what the app may send. Throws a readable message for anything else.
function body(payload, c, me) {
  const product = () => {
    const p = productById(payload.productId)
    if (!p || p.farmerId !== c.farmerId) throw new Error('Product not found')
    if (p.status !== 'active') throw new Error('This product is not on sale')
    return p
  }
  const whole = (n) => (Number.isInteger(Number(n)) && Number(n) > 0 ? Number(n) : null)
  switch (payload?.type) {
    case 'text': {
      const text = String(payload.text ?? '').trim()
      if (!text) throw new Error('Message is empty')
      if (text.length > 1000) throw new Error('Message is too long')
      return { type: 'text', text }
    }
    case 'quick': {
      const q = QUICK[payload.key]
      if (!q || q.auto || (q.from !== 'both' && q.from !== me.role)) throw new Error('Unknown quick reply')
      const params = {}
      for (const k of ['qty', 'price']) if (Number.isFinite(payload.params?.[k])) params[k] = payload.params[k]
      return { type: 'quick', key: payload.key, ...(Object.keys(params).length && { params }) }
    }
    case 'photo': {
      const url = String(payload.dataUrl ?? '')
      if (!url.startsWith('data:image/')) throw new Error('Unsupported photo')
      return { type: 'photo', mediaKey: saveMedia(url), emoji: null, caption: String(payload.caption ?? '').trim().slice(0, 200) }
    }
    case 'voice': {
      const url = String(payload.dataUrl ?? '')
      const duration = Math.round(Number(payload.duration))
      if (!url.startsWith('data:audio/')) throw new Error('Unsupported recording')
      if (!(duration >= 1 && duration <= 60)) throw new Error('Voice notes are 1 to 60 seconds')
      return { type: 'voice', mediaKey: saveMedia(url), duration }
    }
    case 'offer': {
      const p = product()
      const pricePerKg = whole(payload.pricePerKg)
      const quantityKg = whole(payload.quantityKg)
      if (!pricePerKg || !quantityKg) throw new Error('Enter a whole price and quantity')
      if (quantityKg > p.quantityKg) throw new Error('Quantity not available')
      return { type: 'offer', productId: p.id, product: productSnap(p), pricePerKg, quantityKg, status: 'pending', orderId: null }
    }
    case 'request': {
      if (me.role !== 'business') throw new Error('Only buyers send requests')
      const p = product()
      const quantityKg = whole(payload.quantityKg)
      if (!quantityKg) throw new Error('Enter a quantity')
      return { type: 'request', productId: p.id, product: productSnap(p), quantityKg, note: String(payload.note ?? '').trim().slice(0, 300) }
    }
    default:
      throw new Error('Unknown message type')
  }
}

// After my message: a sample user on the other side reads it and answers a few seconds later.
function afterSend(c, me, trigger, sent) {
  c.lastRead[me.id] = sent.createdAt
  const other = otherId(c, me.id)
  if (isSampleUser(other)) scheduleReply(c, trigger, other)
  persist()
}

// payload: { type: 'text', text } | { type: 'quick', key, params? } | { type: 'photo', dataUrl, caption? }
//        | { type: 'voice', dataUrl, duration } | { type: 'offer', productId, pricePerKg, quantityKg }
//        | { type: 'request', productId, quantityKg, note? }
export async function sendMessage(conversationId, payload) {
  await delay(350)
  settleReplies()
  const { me, c } = mine(conversationId)
  const data = body(payload, c, me)
  if (data.type === 'offer') supersedeOffers(c, data.productId)
  if (data.productId) c.productId = data.productId
  const m = pushMessage(c, me.id, data)
  afterSend(c, me, m, m)
  return view(m, c, me.id)
}

// action: 'accept' | 'decline' | 'counter' (counter = { pricePerKg, quantityKg? }). Answering twice changes nothing.
export async function respondToOffer(messageId, action, counter = {}) {
  await delay(400)
  settleReplies()
  const offer = db.messages.find((x) => x.id === messageId && x.type === 'offer')
  if (!offer) throw new Error('Offer not found')
  const { me, c } = mine(offer.conversationId)
  if (offer.senderId === me.id) throw new Error('You cannot answer your own offer')
  if (offer.status !== 'pending') return view(offer, c, me.id)
  let trigger = offer
  let sent
  if (action === 'accept') {
    const p = productById(offer.productId)
    if (!p || p.status !== 'active' || offer.quantityKg > p.quantityKg) throw new Error('Quantity not available')
    offer.status = 'accepted'
    sent = pushMessage(c, me.id, { type: 'quick', key: 'offerAccepted', params: { qty: offer.quantityKg, price: offer.pricePerKg, product: offer.product }, offerId: offer.id })
  } else if (action === 'decline') {
    offer.status = 'declined'
    sent = pushMessage(c, me.id, { type: 'quick', key: 'offerDeclined', offerId: offer.id })
  } else if (action === 'counter') {
    const data = body({ type: 'offer', productId: offer.productId, pricePerKg: counter.pricePerKg, quantityKg: counter.quantityKg ?? offer.quantityKg }, c, me)
    supersedeOffers(c, offer.productId)
    trigger = sent = pushMessage(c, me.id, data)
  } else {
    throw new Error('Unknown action')
  }
  afterSend(c, me, trigger, sent)
  return view(offer, c, me.id)
}

// upTo: the newest message the user has on screen.
export async function markRead(conversationId, upTo = nowIso()) {
  await delay(100)
  const { me, c } = mine(conversationId)
  if (upTo > (c.lastRead[me.id] ?? '')) c.lastRead[me.id] = upTo
  persist()
  return { id: c.id, unread: unreadFor(c, me.id) }
}

export async function getUnreadCount() {
  await delay(150)
  settleReplies()
  const me = currentUser()
  if (!me) return 0
  return db.conversations.filter((c) => isParticipant(c, me.id)).reduce((sum, c) => sum + unreadFor(c, me.id), 0)
}

// An offer the buyer can order at the agreed price (the checkout uses it).
export async function getOffer(id) {
  await delay(250)
  const me = currentUser()
  const m = db.messages.find((x) => x.id === id && x.type === 'offer')
  const c = m && findConversation(m.conversationId)
  if (!me || !c || c.buyerId !== me.id) throw new Error('Offer not found')
  if (m.status !== 'accepted') throw new Error(m.status === 'ordered' ? 'This offer has already been ordered' : 'This offer is not open for ordering')
  return { id: m.id, conversationId: c.id, productId: m.productId, pricePerKg: m.pricePerKg, quantityKg: m.quantityKg, status: m.status }
}

// The whole farmer–buyer chat behind an order, read-only, as evidence for the admin deciding a dispute.
export async function getOrderConversation(orderId) {
  await delay(400)
  const me = currentUser()
  const o = db.orders.find((x) => x.id === orderId)
  if (!o) throw new Error('Order not found')
  if (!me || !(me.role === 'admin' || me.id === o.farmerId || me.id === o.buyerId)) throw new Error('Not allowed')
  const c = db.conversations.find((x) => x.farmerId === o.farmerId && x.buyerId === o.buyerId)
  const side = (m) => (m.senderId === null ? 'system' : m.senderId === o.farmerId ? 'farmer' : 'buyer')
  return {
    farmer: party(o.farmerId), buyer: party(o.buyerId),
    messages: c ? messagesOf(c.id).map((m) => ({ ...m, media: loadMedia(m.mediaKey), side: side(m) })) : [],
  }
}
