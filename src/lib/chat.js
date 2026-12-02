// Chat helpers: the quick-reply catalog, suggested replies, the scam check, the fair-price check and the text used
// for previews and read-aloud. Plain rules, no AI.
import { fmtNum, fmtBDT, fmtTime, fmtShortDate, pick } from './format'

// One tap sends a whole sentence, so a farmer who cannot type can still ask, answer and negotiate.
// from: who may send it. needs: 'product' = only with an active product (the text uses its stock or price).
// auto: sent by the app when an offer is answered, never offered as a chip.
export const QUICK = {
  askQty: { emoji: '⚖️', from: 'business' },
  askPrice: { emoji: '💰', from: 'business' },
  askPhoto: { emoji: '📷', from: 'business' },
  askDelivery: { emoji: '🚚', from: 'business' },
  askWeekly: { emoji: '🔁', from: 'business' },
  askEta: { emoji: '⏱️', from: 'business' },
  looksGood: { emoji: '👍', from: 'business' },
  available: { emoji: '✅', from: 'farmer' },
  soldOut: { emoji: '🚫', from: 'farmer' },
  haveQty: { emoji: '⚖️', from: 'farmer', needs: 'product' },
  priceIs: { emoji: '💰', from: 'farmer', needs: 'product' },
  deliverTomorrow: { emoji: '🚚', from: 'farmer' },
  deliverWeek: { emoji: '📅', from: 'farmer' },
  yesWeekly: { emoji: '🔁', from: 'farmer' },
  dispatched: { emoji: '🚛', from: 'farmer' },
  pleaseOrder: { emoji: '🛒', from: 'farmer' },
  callMe: { emoji: '📞', from: 'both' },
  willCall: { emoji: '☎️', from: 'both' },
  ok: { emoji: '👌', from: 'both' },
  thanks: { emoji: '🙏', from: 'both' },
  offerAccepted: { emoji: '🤝', from: 'both', auto: true },
  offerDeclined: { emoji: '✋', from: 'both', auto: true },
}

// Likely answers to the last message come first. '@offer' opens the price offer sheet, '@photo' the camera.
const NEXT = {
  askQty: ['haveQty', 'soldOut'], askPrice: ['priceIs', '@offer'], askPhoto: ['@photo'],
  askDelivery: ['deliverTomorrow', 'deliverWeek'], askWeekly: ['yesWeekly', 'callMe'], askEta: ['dispatched', 'deliverTomorrow'],
  looksGood: ['thanks', 'pleaseOrder'], available: ['askQty', 'askPrice'], haveQty: ['@offer', 'askPhoto'], priceIs: ['@offer', 'askQty'],
  soldOut: ['thanks'], deliverTomorrow: ['ok'], deliverWeek: ['ok'], yesWeekly: ['thanks'], dispatched: ['thanks', 'askEta'],
  pleaseOrder: ['ok'], callMe: ['willCall', 'ok'], willCall: ['ok'], offerDeclined: ['@offer'],
}
const BASE = {
  farmer: ['available', 'haveQty', 'priceIs', 'deliverTomorrow', 'deliverWeek', 'callMe', 'thanks', 'soldOut'],
  business: ['askQty', 'askPrice', 'askPhoto', 'askDelivery', 'askWeekly', 'callMe', 'thanks'],
}

export function replyChips({ role, last, product }) {
  const active = product?.status === 'active' && product.quantityKg > 0
  const incoming = last && !last.mine && last.type === 'quick' ? NEXT[last.key] ?? [] : []
  const keys = [...new Set([...incoming, '@offer', ...BASE[role] ?? []])]
  return keys
    .filter((k) => {
      if (k === '@offer') return active
      if (k === '@photo') return true
      const q = QUICK[k]
      return q && !q.auto && (q.from === 'both' || q.from === role) && (q.needs !== 'product' || active)
    })
    .map((key) => ({ key, params: key === 'haveQty' ? { qty: product.quantityKg } : key === 'priceIs' ? { price: product.pricePerKg } : undefined }))
}

// Warns (does not block) when someone shares a phone number or asks for money outside the app: the most common
// way farmers lose money to fake buyers. Bangla digits are read too.
const PHONE = /(?:\+?88)?01[3-9]\d{8}/
const MONEY = /bkash|nagad|rocket|upay|advance|send ?money|personal ?number|বিকাশ|নগদ|রকেট|অগ্রিম|এডভান্স|অ্যাডভান্স/i
export function isRisky(text = '') {
  const s = String(text).replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d))
  if (PHONE.test(s.replace(/[\s\-().]/g, ''))) return 'phone'
  if (MONEY.test(s)) return 'money'
  return null
}

// Compares an offered price with today's market price and the 7-day AI forecast.
export function priceCheck(price, market) {
  if (!market?.available || !(price > 0)) return null
  const { today, forecast } = market
  const diff = (price - today) / today
  const verdict = diff > 0.03 ? 'above' : diff >= -0.03 ? 'fair' : diff >= -0.1 ? 'low' : 'tooLow'
  const trend = forecast.price >= today * 1.03 ? 'rising' : forecast.price <= today * 0.97 ? 'falling' : 'stable'
  return { verdict, pct: Math.abs(Math.round(diff * 100)), trend, today, forecast: forecast.price }
}

export function quickParams(params = {}, lang) {
  const out = {}
  if (params.qty != null) out.qty = fmtNum(params.qty, lang)
  if (params.price != null) out.price = fmtBDT(params.price, lang)
  if (params.product) out.crop = pick(params.product, lang)
  return out
}

export const SYSTEM_EMOJI = {
  requested: '🛒', requestedPaid: '🛒', accepted: '✅', paid: '🔒', shipped: '🚚', delivered: '📦', confirmed: '🎉',
  rejected: '❌', disputed: '⚠️', refunded: '↩️', released: '💸',
}

// The words of any message: shown in bubbles and the inbox, and read aloud.
export function messageText(m, t, lang) {
  switch (m.type) {
    case 'text': return m.text
    case 'quick': return t(`chat.quick.${m.key}`, quickParams(m.params, lang))
    case 'photo': return m.caption || t('chat.preview.photo')
    case 'voice': return t('chat.preview.voice')
    case 'offer': return t('chat.preview.offer', { price: fmtBDT(m.pricePerKg, lang), qty: fmtNum(m.quantityKg, lang), crop: pick(m.product, lang) })
    case 'request': return t('chat.preview.request', { qty: fmtNum(m.quantityKg, lang), crop: pick(m.product, lang) })
    case 'system': return t(`chat.system.${m.event}`, { crop: pick(m.order, lang, 'productName'), qty: fmtNum(m.order.quantityKg, lang), total: fmtBDT(m.order.total, lang) })
    default: return ''
  }
}

const TYPE_EMOJI = { photo: '📷', voice: '🎤', offer: '💰', request: '📦' }
export function previewText(m, t, lang) {
  const emoji = m.type === 'quick' ? QUICK[m.key]?.emoji : m.type === 'system' ? SYSTEM_EMOJI[m.event] : TYPE_EMOJI[m.type]
  const text = `${emoji ? `${emoji} ` : ''}${messageText(m, t, lang)}`
  return m.mine ? t('chat.you', { text }) : text
}

// Read-aloud text: no emoji, and "৳32/kg" becomes "32 taka per kilo".
export function speechText(text, lang) {
  return String(text)
    .replace(/\p{Extended_Pictographic}|[‍️]/gu, '')
    .replace(/৳\s?([\d০-৯][\d০-৯,.]*)/g, (_, n) => `${n} ${lang === 'bn' ? 'টাকা' : 'taka'}`)
    .replace(/\s?\/\s?(kg|কেজি)/gi, lang === 'bn' ? ' প্রতি কেজি' : ' per kilo')
    .replace(/\s+/g, ' ')
    .trim()
}

const dayKey = (iso) => new Date(iso).toDateString()
export function dayLabel(iso, t, lang) {
  const today = new Date()
  const yesterday = new Date(today.getTime() - 86400000)
  if (dayKey(iso) === today.toDateString()) return t('chat.today')
  if (dayKey(iso) === yesterday.toDateString()) return t('chat.yesterday')
  return fmtShortDate(iso, lang)
}
export const sameDay = (a, b) => dayKey(a) === dayKey(b)
export const listTime = (iso, t, lang) => (sameDay(iso, new Date().toISOString()) ? fmtTime(iso, lang) : dayLabel(iso, t, lang))
