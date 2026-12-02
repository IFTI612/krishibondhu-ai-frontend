import { hoursAgo } from './time'
import { DISTRICTS } from './weather'
import products from './products'

const FLOW = ['requested', 'accepted', 'paid', 'shipped', 'delivered', 'confirmed']
// Delivery addresses of the seeded businesses (also used when a simulated sample buyer places an order from a chat).
export const BUYER = {
  b1: { district: 'Dhaka', address: 'GreenBasket Distribution Centre, Tejgaon, Dhaka' },
  b2: { district: 'Dhaka', address: 'Karwan Bazar Wholesale Market, Dhaka' },
  b3: { district: 'Chattogram', address: 'Spice Garden Central Kitchen, Agrabad, Chattogram' },
}
const lerp = (a, b, t) => ({ lat: +(a.lat + (b.lat - a.lat) * t).toFixed(4), lng: +(a.lng + (b.lng - a.lng) * t).toFixed(4) })

function make({ id, productId, quantityKg, buyerId, upTo, ageHours, progress = 0, paymentMethod = 'bKash' }) {
  const p = products.find((x) => x.id === productId)
  const origin = { name: p.district, lat: p.lat, lng: p.lng }
  const dc = DISTRICTS[BUYER[buyerId].district]
  const destination = { name: BUYER[buyerId].address, lat: dc.lat, lng: dc.lng }
  const upIdx = FLOW.indexOf(upTo)
  const timeline = FLOW.slice(0, upIdx + 1).map((status, i) => ({ status, timestamp: hoursAgo(ageHours * (1 - i / 6)) }))
  const delivered = upIdx >= FLOW.indexOf('delivered')
  const pos = delivered ? 1 : progress
  return {
    id, productId, productName: p.name, productNameBn: p.nameBn, emoji: p.emoji, crop: p.crop,
    quantityKg, pricePerKg: p.pricePerKg, total: quantityKg * p.pricePerKg,
    buyerId, farmerId: p.farmerId, status: upTo,
    escrow: upTo === 'confirmed' ? 'released' : upIdx >= 2 ? 'held' : 'none',
    paymentMethod: upIdx >= 2 ? paymentMethod : null,
    address: BUYER[buyerId].address, createdAt: timeline[0].timestamp, timeline,
    route: { origin, destination }, progress: pos,
    vehicle: upIdx >= FLOW.indexOf('shipped') ? lerp(origin, destination, pos) : null,
    disputeId: null,
  }
}

const orders = [
  make({ id: 'o1', productId: 'p1', quantityKg: 500, buyerId: 'b1', upTo: 'requested', ageHours: 5 }),
  make({ id: 'o2', productId: 'p2', quantityKg: 200, buyerId: 'b2', upTo: 'accepted', ageHours: 48 }),
  make({ id: 'o3', productId: 'p3', quantityKg: 1000, buyerId: 'b1', upTo: 'paid', ageHours: 72, paymentMethod: 'Bank' }),
  make({ id: 'o4', productId: 'p5', quantityKg: 150, buyerId: 'b2', upTo: 'shipped', ageHours: 120, progress: 0.55, paymentMethod: 'Nagad' }),
  make({ id: 'o5', productId: 'p9', quantityKg: 200, buyerId: 'b1', upTo: 'delivered', ageHours: 168 }),
  make({ id: 'o6', productId: 'p7', quantityKg: 800, buyerId: 'b3', upTo: 'confirmed', ageHours: 240, paymentMethod: 'Card' }),
  make({ id: 'o7', productId: 'p4', quantityKg: 1500, buyerId: 'b1', upTo: 'delivered', ageHours: 216 }),
  // Earlier completed orders (history for the KrishiScore)
  make({ id: 'o9', productId: 'p14', quantityKg: 600, buyerId: 'b2', upTo: 'confirmed', ageHours: 1440, paymentMethod: 'Bank' }),
  make({ id: 'o10', productId: 'p3', quantityKg: 1500, buyerId: 'b1', upTo: 'confirmed', ageHours: 1080, paymentMethod: 'Bank' }),
  make({ id: 'o11', productId: 'p1', quantityKg: 800, buyerId: 'b3', upTo: 'confirmed', ageHours: 672, paymentMethod: 'Card' }),
  make({ id: 'o12', productId: 'p12', quantityKg: 300, buyerId: 'b2', upTo: 'confirmed', ageHours: 480, paymentMethod: 'Nagad' }),
  make({ id: 'o13', productId: 'p11', quantityKg: 1000, buyerId: 'b2', upTo: 'confirmed', ageHours: 960, paymentMethod: 'bKash' }),
  make({ id: 'o8', productId: 'p6', quantityKg: 300, buyerId: 'b3', upTo: 'shipped', ageHours: 96, progress: 0.3, paymentMethod: 'bKash' }),
]

// o7 is the disputed order.
const o7 = orders.find((o) => o.id === 'o7')
o7.status = 'disputed'
o7.disputeId = 'd1'
o7.timeline.push({ status: 'disputed', timestamp: hoursAgo(20) })

export const disputes = [
  {
    id: 'd1', orderId: 'o7', raisedBy: 'b1', reason: 'quality',
    description: 'About a fifth of the rice sacks arrived damp and smelled musty.',
    farmerClaim: 'The rice was dry and graded B at dispatch. Moisture most likely came from rain during transit.',
    status: 'open', resolution: null, createdAt: hoursAgo(20), resolvedAt: null,
  },
]

export default orders
