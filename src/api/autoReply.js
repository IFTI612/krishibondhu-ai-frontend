// Simulated sample users. Every farmer and business except the two demo logins answers chats on their own, after a
// short "seen" and "typing…" pause, so one person can try messaging and price negotiation alone. Plain rules, no AI.
// Mock backend internals, not called by pages. Phase 2 backend swap: delete this file (real people answer).
import { db, persist } from './mockStore'
import { BUYER } from '../mocks/orders'
import { newId, findConversation, userById, productById, productSnap, pushMessage, supersedeOffers } from './chatStore'
import { placeOrder } from './orderCore'

const READ_AFTER = 1500
const REPLY_AFTER = 4500

// The first farmer and the first business are the demo logins: they never answer automatically.
export function isSampleUser(id) {
  const u = userById(id)
  if (!u || !['farmer', 'business'].includes(u.role)) return false
  return db.users.find((x) => x.role === u.role)?.id !== u.id
}

// Only the latest message gets an answer: three quick taps in a row produce one reply, not three.
export function scheduleReply(c, trigger, fromId, now = Date.now()) {
  db.pendingReplies = db.pendingReplies.filter((r) => r.conversationId !== c.id)
  db.pendingReplies.push({ id: newId('r'), conversationId: c.id, fromId, triggerId: trigger.id, readAt: now + READ_AFTER, dueAt: now + REPLY_AFTER })
}

export const typingIn = (conversationId, now = Date.now()) =>
  db.pendingReplies.some((r) => r.conversationId === conversationId && r.readAt <= now && now < r.dueAt)

// Called at the start of every chat request. Replies are stamped with the time they are delivered (not the time they
// were due), so a reply can never land behind what the user has already read.
export function settleReplies(now = Date.now()) {
  if (!db.pendingReplies.length) return
  let tick = 0
  const clock = () => new Date(now + tick++).toISOString()
  const keep = []
  for (const r of db.pendingReplies) {
    const c = findConversation(r.conversationId)
    if (!c) continue
    if (r.readAt > now) { keep.push(r); continue }
    c.lastRead ??= {}
    c.lastRead[r.fromId] = clock() // "seen" ticks turn blue while they type
    if (r.dueAt > now) { keep.push(r); continue }
    answer(c, r, clock)
  }
  db.pendingReplies = keep
  if (tick) persist()
}

const quick = (key, params, extra) => ({ type: 'quick', key, ...(params && { params }), ...extra })
const offerBody = (p, pricePerKg, quantityKg) =>
  ({ type: 'offer', productId: p.id, product: productSnap(p), pricePerKg, quantityKg, status: 'pending', orderId: null })
const inStock = (p) => p && p.status === 'active' && p.quantityKg > 0

function topicProduct(c) {
  const p = productById(c.productId)
  if (p?.farmerId === c.farmerId) return p
  return db.products.find((x) => x.farmerId === c.farmerId && inStock(x)) ?? null
}

function answer(c, r, clock) {
  const trigger = db.messages.find((m) => m.id === r.triggerId)
  const from = userById(r.fromId)
  if (!trigger || !from) return
  const say = (body) => pushMessage(c, from.id, body, { at: clock() })
  const asFarmer = from.role === 'farmer'

  if (trigger.type === 'offer') return answerOffer(c, trigger, from, say, clock)
  if (trigger.type === 'request') {
    const p = productById(trigger.productId)
    if (!asFarmer || !inStock(p)) return say(quick(asFarmer ? 'soldOut' : 'ok'))
    supersedeOffers(c, p.id)
    return say(offerBody(p, p.pricePerKg, Math.min(trigger.quantityKg, p.quantityKg)))
  }
  if (trigger.type === 'photo') return say(quick(asFarmer ? 'thanks' : 'looksGood'))
  if (trigger.type !== 'quick') return say(quick(asFarmer ? 'ok' : 'thanks'))

  const p = topicProduct(c)
  if (asFarmer) {
    switch (trigger.key) {
      case 'askQty': return say(inStock(p) ? quick('haveQty', { qty: p.quantityKg }) : quick('soldOut'))
      case 'askPrice': return say(inStock(p) ? quick('priceIs', { price: p.pricePerKg }) : quick('soldOut'))
      case 'askPhoto': return say({ type: 'photo', mediaKey: null, emoji: p?.emoji ?? '🌾', caption: '' })
      case 'askDelivery': return say(quick('deliverTomorrow'))
      case 'askWeekly': return say(quick('yesWeekly'))
      case 'askEta': return say(quick('dispatched'))
      case 'callMe': return say(quick('willCall'))
      default: return say(quick('ok'))
    }
  }
  switch (trigger.key) {
    case 'available': return say(quick('askQty'))
    case 'haveQty':
    case 'priceIs':
      if (!inStock(p)) return say(quick('thanks'))
      supersedeOffers(c, p.id)
      return say(offerBody(p, Math.round(p.pricePerKg * 0.92), Math.min(500, p.quantityKg)))
    case 'soldOut': return say(quick('ok'))
    case 'callMe': return say(quick('willCall'))
    default: return say(quick('thanks'))
  }
}

// Haggling rules: accept within 5% of their own last price, meet halfway within 15%, otherwise say no.
function answerOffer(c, offer, from, say, clock) {
  const asFarmer = from.role === 'farmer'
  const p = productById(offer.productId)
  if (offer.senderId === from.id) {
    // The user answered this sample user's own offer.
    if (offer.status === 'accepted') return asFarmer ? say(quick('pleaseOrder')) : order(c, offer, from, say, clock)
    return say(quick('ok'))
  }
  if (offer.status !== 'pending') return say(quick('ok'))
  if (!inStock(p) || offer.quantityKg > p.quantityKg) return say(quick(asFarmer ? 'soldOut' : 'ok'))

  const own = [...db.messages].reverse().find((m) => m.conversationId === c.id && m.type === 'offer' && m.senderId === from.id && m.productId === p.id)
  const ref = own?.pricePerKg ?? (asFarmer ? p.pricePerKg : Math.round(p.pricePerKg * 0.9))
  const x = offer.pricePerKg
  const close = asFarmer ? x >= ref * 0.95 : x <= ref * 1.05
  const reach = asFarmer ? x >= ref * 0.85 : x <= ref * 1.15
  const mid = Math.round((x + ref) / 2)
  if (close || (reach && mid === x)) {
    offer.status = 'accepted'
    say(quick('offerAccepted', { qty: offer.quantityKg, price: x, product: offer.product }, { offerId: offer.id }))
    if (!asFarmer) order(c, offer, from, say, clock)
    return
  }
  if (reach) {
    supersedeOffers(c, p.id)
    return say(offerBody(p, mid, offer.quantityKg))
  }
  offer.status = 'declined'
  return say(quick('offerDeclined', null, { offerId: offer.id }))
}

// A sample business orders an agreed deal straight away and pays into escrow, like a real buyer would.
function order(c, offer, buyer, say, clock) {
  say(quick('thanks'))
  try {
    placeOrder(buyer, {
      productId: offer.productId, quantityKg: offer.quantityKg, offerId: offer.id, paymentMethod: 'bKash',
      address: BUYER[buyer.id]?.address ?? buyer.district,
    }, clock())
  } catch {
    say(quick('callMe'))
  }
}
