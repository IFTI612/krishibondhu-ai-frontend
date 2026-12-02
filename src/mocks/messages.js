import { hoursAgo } from './time'
import products from './products'
import orders from './orders'

// Seeded chats: one conversation per farmer–business pair (like IMO/WhatsApp). Quick replies, offers and order
// updates are stored as keys, so each person reads them in their own language. Typed text stays as written:
// the Dhaka businesses type in English, the farmers in Bangla.
// lastRead = when each side last opened the chat (drives unread counts and the ✓✓ "seen" ticks).

const prod = (id) => {
  const p = products.find((x) => x.id === id)
  return { id: p.id, name: p.name, nameBn: p.nameBn, emoji: p.emoji, crop: p.crop }
}
const ord = (id) => {
  const o = orders.find((x) => x.id === id)
  return { id: o.id, productName: o.productName, productNameBn: o.productNameBn, emoji: o.emoji, quantityKg: o.quantityKg, total: o.total }
}

let n = 0
const msg = (conversationId, senderId, hours, body, actorId = senderId) => ({ id: `m${++n}`, conversationId, senderId, actorId, createdAt: hoursAgo(hours), ...body })
const quick = (key, params) => ({ type: 'quick', key, ...(params && { params }) })
const text = (value) => ({ type: 'text', text: value })
const photo = (emoji, caption = '') => ({ type: 'photo', mediaKey: null, emoji, caption })
const system = (event, orderId) => ({ type: 'system', event, order: ord(orderId) })
const offer = (productId, pricePerKg, quantityKg) => ({ type: 'offer', productId, product: prod(productId), pricePerKg, quantityKg, status: 'pending', orderId: null })

const messages = [
  // c1: Abdul Karim (farmer demo login) and GreenBasket (business demo login): rice order paid, potato talk, new potato order.
  msg('c1', null, 72, system('requested', 'o3'), 'b1'),
  msg('c1', null, 60, system('accepted', 'o3'), 'f1'),
  msg('c1', null, 48, system('paid', 'o3'), 'b1'),
  msg('c1', 'b1', 30, quick('askQty')),
  msg('c1', 'f1', 29.5, quick('haveQty', { qty: 2000 })),
  msg('c1', 'b1', 29, quick('askPhoto')),
  msg('c1', 'f1', 28, photo('🥔')),
  msg('c1', 'b1', 27, text('Good size. We need potatoes every week for our Gulshan and Dhanmondi outlets.')),
  msg('c1', 'f1', 26, text('প্রতি সপ্তাহে ৫০০ কেজি দিতে পারব। আলু কোল্ড স্টোরেজের না, একদম নতুন।')),
  msg('c1', null, 5, system('requested', 'o1'), 'b1'),
  msg('c1', 'b1', 4.8, quick('askDelivery')),

  // c2: Karwan Bazar (sample user, replies on its own) bargains for potatoes with a low offer.
  msg('c2', 'b2', 50, quick('askPrice')),
  msg('c2', 'f1', 49, quick('priceIs', { price: 32 })),
  msg('c2', 'b2', 3, offer('p1', 28, 1500)),
  msg('c2', 'b2', 2.9, quick('askWeekly')),

  // c3: Spice Garden (unverified) asks for a payment outside the platform: the safety check flags it.
  msg('c3', 'b3', 98, text('Need Himsagar mangoes for our lassi. Grade A only, please.')),
  msg('c3', 'f1', 97, quick('available')),
  msg('c3', null, 96, system('requestedPaid', 'o8'), 'b3'),
  msg('c3', null, 80, system('accepted', 'o8'), 'f1'),
  msg('c3', null, 48, system('shipped', 'o8'), 'f1'),
  msg('c3', 'f1', 47.5, quick('dispatched')),
  msg('c3', 'b3', 6, quick('askEta')),
  msg('c3', 'b3', 5.5, text("Please share your bKash number. We'll pay the transport cost directly.")),

  // c4: Rahima Begum and GreenBasket: the damp-paddy dispute (o7). The admin reads this chat as evidence.
  msg('c4', 'b1', 220, text('Is the paddy fully dry? We store it for two months.')),
  msg('c4', 'f2', 219.5, text('হ্যাঁ, ধান রোদে ভালো করে শুকানো। গ্রেড বি।')),
  msg('c4', 'f2', 219, photo('🌾')),
  msg('c4', null, 216, system('requested', 'o7'), 'b1'),
  msg('c4', null, 180, system('accepted', 'o7'), 'f2'),
  msg('c4', null, 144, system('paid', 'o7'), 'b1'),
  msg('c4', null, 108, system('shipped', 'o7'), 'f2'),
  msg('c4', null, 72, system('delivered', 'o7'), null),
  msg('c4', 'b1', 22, photo('🌾', 'Damp sacks on arrival')),
  msg('c4', 'b1', 21, text('About 300 kg is damp and smells musty. We have to raise a dispute.')),
  msg('c4', null, 20, system('disputed', 'o7'), 'b1'),
  msg('c4', 'f2', 19, text('পাঠানোর সময় ধান শুকনো ছিল। পথে বৃষ্টি হয়েছিল, ট্রাকে ত্রিপল ছিল না।')),
]

const read = (hoursBySide) => Object.fromEntries(Object.entries(hoursBySide).map(([id, h]) => [id, hoursAgo(h)]))
const CONVERSATIONS = [
  { id: 'c1', farmerId: 'f1', buyerId: 'b1', productId: 'p1', orderId: 'o1', lastRead: read({ f1: 26, b1: 4.8 }) },
  { id: 'c2', farmerId: 'f1', buyerId: 'b2', productId: 'p1', orderId: null, lastRead: read({ f1: 49, b2: 2.9 }) },
  { id: 'c3', farmerId: 'f1', buyerId: 'b3', productId: 'p6', orderId: 'o8', lastRead: read({ f1: 40, b3: 5.5 }) },
  { id: 'c4', farmerId: 'f2', buyerId: 'b1', productId: 'p4', orderId: 'o7', lastRead: read({ f2: 19, b1: 21 }) },
]

export const conversations = CONVERSATIONS.map((c) => {
  const own = messages.filter((m) => m.conversationId === c.id)
  return { ...c, createdAt: own[0].createdAt, updatedAt: own[own.length - 1].createdAt }
})

export default messages
