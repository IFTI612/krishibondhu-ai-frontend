// Phase 2: GET /api/admin/stats, GET /api/admin/users, PATCH /api/admin/users/:id/verify,
//          GET /api/admin/disputes, PATCH /api/admin/disputes/:id/resolve, GET /api/admin/market-intelligence
import { delay, currentUser } from './client'
import { db, persist } from './mockStore'
import { postOrderEvent } from './chatStore'
import { PRICES, DISTRICT_FACTOR, SUPPLY_DEMAND } from '../mocks/prices'

const COMMISSION = 0.03
const name = (id) => db.users.find((u) => u.id === id)
const pickName = (id) => { const u = name(id); return u && { name: u.name, nameBn: u.nameBn } }

export async function getAdminStats() {
  await delay()
  const counted = db.orders.filter((o) => !['rejected', 'refunded'].includes(o.status))
  const gmv = counted.reduce((s, o) => s + o.total, 0)

  const ordersOverTime = Array.from({ length: 14 }, (_, i) => {
    const day = new Date(Date.now() - (13 - i) * 86400000).toISOString().slice(0, 10)
    return { date: day, orders: db.orders.filter((o) => o.createdAt.slice(0, 10) === day).length }
  })

  const byCrop = {}
  counted.forEach((o) => {
    byCrop[o.crop] ??= { crop: o.crop, name: o.productName, nameBn: o.productNameBn, total: 0 }
    byCrop[o.crop].total += o.total
  })

  const recentActivity = db.orders
    .flatMap((o) => o.timeline.map((t) => ({ orderId: o.id, status: t.status, timestamp: t.timestamp, productName: o.productName, productNameBn: o.productNameBn, buyer: pickName(o.buyerId), farmer: pickName(o.farmerId) })))
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
    .slice(0, 8)

  return {
    totalUsers: db.users.filter((u) => ['farmer', 'business'].includes(u.role)).length,
    farmers: db.users.filter((u) => u.role === 'farmer').length,
    businesses: db.users.filter((u) => u.role === 'business').length,
    activeListings: db.products.filter((p) => p.status === 'active').length,
    totalOrders: db.orders.length,
    gmv, commissionRate: COMMISSION, platformRevenue: Math.round(gmv * COMMISSION),
    ordersOverTime,
    topCrops: Object.values(byCrop).sort((a, b) => b.total - a.total).slice(0, 5),
    recentActivity,
  }
}

export async function getUsers() {
  await delay()
  return db.users.filter((u) => ['farmer', 'business'].includes(u.role)).map((u) => ({
    ...u,
    listings: db.products.filter((p) => p.farmerId === u.id).length,
    ordersCount: db.orders.filter((o) => o.farmerId === u.id || o.buyerId === u.id).length,
  }))
}

// verified omitted = toggle
export async function verifyUser(id, verified) {
  await delay(400)
  const u = name(id)
  if (!u) throw new Error('User not found')
  u.verified = verified ?? !u.verified
  persist()
  return { ...u }
}

export async function getDisputes() {
  await delay()
  return db.disputes.map((d) => {
    const o = db.orders.find((x) => x.id === d.orderId)
    return { ...d, order: o && { id: o.id, productName: o.productName, productNameBn: o.productNameBn, emoji: o.emoji, quantityKg: o.quantityKg, total: o.total, status: o.status, escrow: o.escrow }, buyer: name(d.raisedBy), farmer: o && name(o.farmerId) }
  })
}

// resolution: 'refund_buyer' | 'release_farmer'
export async function resolveDispute(id, resolution) {
  await delay(600)
  const d = db.disputes.find((x) => x.id === id)
  if (!d) throw new Error('Dispute not found')
  const o = db.orders.find((x) => x.id === d.orderId)
  const now = new Date().toISOString()
  if (resolution === 'refund_buyer') { o.status = 'refunded'; o.escrow = 'refunded'; o.timeline.push({ status: 'refunded', timestamp: now }) }
  else if (resolution === 'release_farmer') { o.status = 'confirmed'; o.escrow = 'released'; o.timeline.push({ status: 'confirmed', timestamp: now }) }
  else throw new Error('Unknown resolution')
  d.status = 'resolved'; d.resolution = resolution; d.resolvedAt = now
  postOrderEvent(o, resolution === 'refund_buyer' ? 'refunded' : 'released', currentUser()?.id ?? null)
  persist()
  return { ...d }
}

// Rule-based insights from supply/demand ratios. `key` maps to i18n `intel.<key>`.
export async function getMarketIntelligence() {
  await delay(700)
  const crops = [...new Set(SUPPLY_DEMAND.map((r) => r.crop))]
  const supplyDemand = crops.map((crop) => {
    const rows = SUPPLY_DEMAND.filter((r) => r.crop === crop)
    return { crop, supply: rows.reduce((s, r) => s + r.supply, 0), demand: rows.reduce((s, r) => s + r.demand, 0) }
  })
  const regional = crops.map((crop) => ({
    crop,
    prices: Object.fromEntries(Object.entries(DISTRICT_FACTOR).map(([d, f]) => [d, Math.round(PRICES[crop].today * (1 + f) * 10) / 10])),
  }))
  const insights = SUPPLY_DEMAND
    .map((r) => ({ ...r, ratio: r.supply / r.demand }))
    .filter((r) => r.ratio >= 1.25 || r.ratio <= 0.8)
    .sort((a, b) => Math.abs(b.ratio - 1) - Math.abs(a.ratio - 1))
    .slice(0, 4)
    .map((r) => ({
      id: `${r.crop}-${r.district}`, key: r.ratio > 1 ? 'oversupply' : 'shortage', crop: r.crop, district: r.district,
      pct: Math.round(Math.abs(r.ratio - 1) * 100),
    }))
  return { supplyDemand, regional, insights }
}
