// Phase 2: GET /api/orders?role=, GET /api/orders/:id, POST /api/orders, PATCH /api/orders/:id/status,
//          POST /api/orders/:id/dispute, PATCH /api/orders/:id/tracking
import { delay, currentUser } from './client'
import { db, persist } from './db'
import { DISTRICTS } from '../mocks/weather'

const lerp = (a, b, t) => ({ lat: +(a.lat + (b.lat - a.lat) * t).toFixed(4), lng: +(a.lng + (b.lng - a.lng) * t).toFixed(4) })
const party = (id) => {
  const u = db.users.find((x) => x.id === id)
  return u && { id: u.id, name: u.name, nameBn: u.nameBn, district: u.district, phone: u.phone, avatar: u.avatar, verified: u.verified, trustScore: u.trustScore }
}
const enrich = (o) => ({ ...o, buyer: party(o.buyerId), farmer: party(o.farmerId) })
const find = (id) => {
  const o = db.orders.find((x) => x.id === id)
  if (!o) throw new Error('Order not found')
  return o
}

export async function getOrders({ role } = {}) {
  await delay()
  const me = currentUser()
  let list = db.orders
  if (role === 'farmer') list = list.filter((o) => o.farmerId === me?.id)
  else if (role === 'business') list = list.filter((o) => o.buyerId === me?.id)
  return [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map(enrich)
}

export async function getOrder(id) {
  await delay(400)
  return enrich(find(id))
}

// data: { productId, quantityKg, address, paymentMethod? }. With a paymentMethod the money is held in escrow immediately.
export async function createOrder({ productId, quantityKg, address, paymentMethod }) {
  await delay(900)
  const p = db.products.find((x) => x.id === productId)
  const buyer = currentUser()
  if (!p || p.status !== 'active') throw new Error('Product is not available')
  if (!(quantityKg > 0) || quantityKg > p.quantityKg) throw new Error('Quantity not available')
  const dc = DISTRICTS[buyer.district] ?? DISTRICTS.Dhaka
  const now = new Date().toISOString()
  const order = {
    id: `o-${Date.now().toString(36)}`, productId, productName: p.name, productNameBn: p.nameBn, emoji: p.emoji, crop: p.crop,
    quantityKg: Number(quantityKg), pricePerKg: p.pricePerKg, total: Number(quantityKg) * p.pricePerKg,
    buyerId: buyer.id, farmerId: p.farmerId, status: 'requested', escrow: paymentMethod ? 'held' : 'none', paymentMethod: paymentMethod ?? null,
    address, createdAt: now, timeline: [{ status: 'requested', timestamp: now }],
    route: { origin: { name: p.district, lat: p.lat, lng: p.lng }, destination: { name: address, lat: dc.lat, lng: dc.lng } },
    progress: 0, vehicle: null, disputeId: null,
  }
  p.quantityKg -= order.quantityKg
  db.orders.unshift(order)
  persist()
  return enrich(order)
}

// extra: { paymentMethod } when status === 'paid'
// Legal transitions. Anything else (double click, racing timers) is ignored so the timeline never gets duplicates.
const FROM = { accepted: ['requested'], rejected: ['requested'], paid: ['accepted'], shipped: ['paid'], delivered: ['shipped'], confirmed: ['shipped', 'delivered'] }

export async function updateOrderStatus(id, status, extra = {}) {
  await delay(500)
  const o = find(id)
  if (!FROM[status]) throw new Error(`Unknown status: ${status}`)
  if (!FROM[status].includes(o.status)) return enrich(o)
  const push = (s) => o.timeline.push({ status: s, timestamp: new Date().toISOString() })
  const { origin, destination } = o.route
  switch (status) {
    case 'accepted':
      push('accepted'); o.status = 'accepted'
      if (o.escrow === 'held') { push('paid'); o.status = 'paid' } // buyer already paid at checkout
      break
    case 'paid':
      o.escrow = 'held'; o.paymentMethod = extra.paymentMethod ?? o.paymentMethod; push('paid'); o.status = 'paid'
      break
    case 'shipped':
      o.progress = 0.1; o.vehicle = lerp(origin, destination, 0.1); push('shipped'); o.status = 'shipped'
      break
    case 'delivered':
      o.progress = 1; o.vehicle = { lat: destination.lat, lng: destination.lng }; push('delivered'); o.status = 'delivered'
      break
    case 'confirmed':
      if (!o.timeline.some((t) => t.status === 'delivered')) push('delivered')
      o.progress = 1; o.vehicle = { lat: destination.lat, lng: destination.lng }
      o.escrow = 'released'; push('confirmed'); o.status = 'confirmed'
      break
    case 'rejected': {
      push('rejected'); o.status = 'rejected'
      if (o.escrow === 'held') o.escrow = 'refunded'
      const p = db.products.find((x) => x.id === o.productId)
      if (p) p.quantityKg += o.quantityKg
      break
    }
    default:
      break
  }
  persist()
  return enrich(o)
}

// Moves the delivery vehicle along the route (progress 0..1). Used by the tracking map simulation.
export async function updateTracking(id, progress) {
  await delay(100)
  const o = find(id)
  o.progress = Math.min(1, Math.max(0, progress))
  o.vehicle = lerp(o.route.origin, o.route.destination, o.progress)
  persist()
  return enrich(o)
}

export async function raiseDispute(orderId, reason, description = '') {
  await delay(600)
  const o = find(orderId)
  if (o.disputeId) throw new Error('Order already disputed')
  const now = new Date().toISOString()
  const dispute = {
    id: `d-${Date.now().toString(36)}`, orderId, raisedBy: currentUser().id, reason, description,
    farmerClaim: '', status: 'open', resolution: null, createdAt: now, resolvedAt: null,
  }
  db.disputes.unshift(dispute)
  o.disputeId = dispute.id
  o.status = 'disputed'
  o.timeline.push({ status: 'disputed', timestamp: now })
  persist()
  return { ...dispute }
}
