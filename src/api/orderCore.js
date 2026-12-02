// Order creation shared by the business checkout (orders.js) and the simulated sample buyers (autoReply.js).
// Mock backend internals, not called by pages. Phase 2 backend swap: POST /api/orders does this on the server.
import { db, persist } from './mockStore'
import { DISTRICTS } from '../mocks/weather'
import { postOrderEvent, newId } from './chatStore'

// An offer agreed in the chat can be ordered once, by its buyer, for exactly the agreed quantity.
export function usableOffer(offerId, { buyerId, productId, quantityKg }) {
  const m = db.messages.find((x) => x.id === offerId && x.type === 'offer')
  const c = m && db.conversations.find((x) => x.id === m.conversationId)
  if (!m || !c || c.buyerId !== buyerId) throw new Error('Offer not found')
  if (m.status !== 'accepted') throw new Error('This offer is not open for ordering')
  if (productId && m.productId !== productId) throw new Error('This offer is for another product')
  if (quantityKg != null && Number(quantityKg) !== m.quantityKg) throw new Error('Quantity does not match the offer')
  return m
}

// data: { productId, quantityKg, address, paymentMethod?, offerId? }. With a paymentMethod the money is held in escrow
// immediately. With an accepted chat offer the agreed price per kg replaces the listed price.
// now: the time of the order (the reply simulation passes its own clock so the chat stays in order).
export function placeOrder(buyer, { productId, quantityKg, address, paymentMethod, offerId }, now = new Date().toISOString()) {
  const p = db.products.find((x) => x.id === productId)
  if (!p || p.status !== 'active') throw new Error('Product is not available')
  const qty = Number(quantityKg)
  if (!(qty > 0) || qty > p.quantityKg) throw new Error('Quantity not available')
  const offer = offerId ? usableOffer(offerId, { buyerId: buyer.id, productId, quantityKg: qty }) : null
  const pricePerKg = offer ? offer.pricePerKg : p.pricePerKg
  const dc = DISTRICTS[buyer.district] ?? DISTRICTS.Dhaka
  const order = {
    id: newId('o'), productId, productName: p.name, productNameBn: p.nameBn, emoji: p.emoji, crop: p.crop,
    quantityKg: qty, pricePerKg, total: qty * pricePerKg,
    buyerId: buyer.id, farmerId: p.farmerId, status: 'requested', escrow: paymentMethod ? 'held' : 'none', paymentMethod: paymentMethod ?? null,
    address, createdAt: now, timeline: [{ status: 'requested', timestamp: now }],
    route: { origin: { name: p.district, lat: p.lat, lng: p.lng }, destination: { name: address, lat: dc.lat, lng: dc.lng } },
    progress: 0, vehicle: null, disputeId: null, offerId: offer?.id ?? null,
  }
  p.quantityKg -= qty
  db.orders.unshift(order)
  if (offer) { offer.status = 'ordered'; offer.orderId = order.id }
  postOrderEvent(order, order.escrow === 'held' ? 'requestedPaid' : 'requested', buyer.id, now)
  persist()
  return order
}
