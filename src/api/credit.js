// KrishiScore: a transparent, rule-based points system (0-1000) built from real marketplace activity,
// used by banks to decide on small loans. Not a machine-learning model.
// Phase 2: GET /api/credit/score?farmerId=, PATCH /api/credit/sharing, GET/POST /api/loans,
//          GET /api/bank/applications, PATCH /api/bank/applications/:id, GET /api/bank/farmers, GET /api/bank/stats
import { delay, currentUser } from './client'
import { db, persist } from './mockStore'

export const MAX_POINTS = 1000
// Indicative small-loan limit (BDT) per band. The bank always makes the final decision.
export const BANDS = [
  { key: 'building', min: 0, limit: 0 },
  { key: 'fair', min: 400, limit: 15000 },
  { key: 'good', min: 550, limit: 40000 },
  { key: 'veryGood', min: 700, limit: 75000 },
  { key: 'excellent', min: 850, limit: 100000 },
]
export const CATEGORY_MAX = { sales: 250, reliability: 200, disputes: 150, buyers: 100, profile: 100, activity: 100, consistency: 100 }

const DAY = 86400000
const bandOf = (total) => [...BANDS].reverse().find((b) => total >= b.min)

// Pure function of the shared database, so the score moves as soon as orders, disputes or listings change.
export function computeScore(farmerId) {
  const farmer = db.users.find((u) => u.id === farmerId)
  const orders = db.orders.filter((o) => o.farmerId === farmerId)
  const completed = orders.filter((o) => o.status === 'confirmed')
  const refunded = orders.filter((o) => o.status === 'refunded').length
  const disputedOpen = orders.filter((o) => o.status === 'disputed').length
  const considered = completed.length + refunded + disputedOpen
  const gmv = completed.reduce((s, o) => s + o.total, 0)
  const buyers = new Set(completed.map((o) => o.buyerId)).size
  const listings = db.products.filter((p) => p.farmerId === farmerId && p.status === 'active').length
  const scans = db.scans.filter((s) => s.farmerId === farmerId).length
  const recent = orders.filter((o) => o.status !== 'rejected' && Date.now() - new Date(o.createdAt).getTime() <= 30 * DAY).length

  const points = {
    sales: Math.round(CATEGORY_MAX.sales * Math.min(1, gmv / 300000)),
    reliability: considered ? Math.round(CATEGORY_MAX.reliability * (completed.length / considered) * Math.min(1, considered / 5)) : 0,
    disputes: completed.length > 0 ? Math.max(0, CATEGORY_MAX.disputes - 50 * disputedOpen - 75 * refunded) : 0,
    buyers: buyers === 0 ? 0 : [20, 45, 65, 85, 100][Math.min(buyers, 5) - 1],
    profile: (farmer.verified ? 60 : 0) + Math.round((40 * farmer.trustScore) / 100),
    activity: Math.min(50, listings * 10) + Math.min(50, Math.round(scans * 12.5)),
    consistency: Math.min(100, recent * 25),
  }
  const categories = Object.keys(CATEGORY_MAX).map((key) => ({ key, points: points[key], max: CATEGORY_MAX[key] }))
  const total = categories.reduce((s, c) => s + c.points, 0)
  const band = bandOf(total)
  const next = BANDS[BANDS.indexOf(band) + 1] ?? null

  // Tips: the categories with the most points still available.
  const tips = categories.filter((c) => c.max - c.points >= 15).sort((a, b) => b.max - b.points - (a.max - a.points)).slice(0, 3).map((c) => ({ key: c.key, gap: c.max - c.points }))

  return {
    farmerId, total, max: MAX_POINTS, band: band.key, limit: band.limit,
    next: next && { band: next.key, pointsNeeded: next.min - total, limit: next.limit },
    categories, tips,
    facts: { gmv, completed: completed.length, considered, refunded, disputedOpen, buyers, listings, scans, recent, verified: farmer.verified, trust: farmer.trustScore },
  }
}

const who = (id) => {
  const u = db.users.find((x) => x.id === id)
  return u && { id: u.id, name: u.name, nameBn: u.nameBn, district: u.district, avatar: u.avatar, verified: u.verified, phone: u.phone }
}
const sharing = (id) => Boolean(db.users.find((u) => u.id === id)?.shareScore)

export async function getCreditScore(farmerId) {
  await delay(500)
  const id = farmerId ?? currentUser().id
  return { ...computeScore(id), farmer: who(id), shareScore: sharing(id) }
}

export async function setScoreSharing(share) {
  await delay(300)
  const u = db.users.find((x) => x.id === currentUser().id)
  u.shareScore = Boolean(share)
  persist()
  return { shareScore: u.shareScore }
}

export async function getMyLoans() {
  await delay()
  return db.loans.filter((l) => l.farmerId === currentUser()?.id).sort((a, b) => b.requestedAt.localeCompare(a.requestedAt))
}

// data: { amount, purpose, months }. Applying also shares the score with the bank (consent).
export async function applyForLoan({ amount, purpose, months }) {
  await delay(800)
  const me = currentUser()
  const score = computeScore(me.id)
  if (score.limit <= 0) throw new Error('Not eligible yet')
  if (!(amount > 0) || amount > score.limit) throw new Error('Amount exceeds the limit')
  if (db.loans.some((l) => l.farmerId === me.id && l.status === 'submitted')) throw new Error('An application is already under review')
  const loan = {
    id: `l-${Date.now().toString(36)}`, farmerId: me.id, amount: Number(amount), purpose, months: Number(months), status: 'submitted',
    requestedAt: new Date().toISOString(), decidedAt: null, approvedAmount: null, declineReason: null,
    snapshot: { total: score.total, band: score.band, limit: score.limit },
  }
  db.loans.unshift(loan)
  db.users.find((u) => u.id === me.id).shareScore = true
  persist()
  return { ...loan }
}

// ---------- bank side ----------
const withFarmer = (l) => ({ ...l, farmer: who(l.farmerId), score: computeScore(l.farmerId) })

export async function getLoanApplications() {
  await delay()
  const rank = { submitted: 0, approved: 1, declined: 1 }
  return db.loans.map(withFarmer).sort((a, b) => rank[a.status] - rank[b.status] || b.requestedAt.localeCompare(a.requestedAt))
}

// decision: 'approve' | 'decline'. extra: { amount } for approve, { reason } for decline.
export async function decideLoan(id, decision, extra = {}) {
  await delay(600)
  const l = db.loans.find((x) => x.id === id)
  if (!l) throw new Error('Application not found')
  if (l.status !== 'submitted') return withFarmer(l)
  if (decision === 'approve') {
    if (!(extra.amount > 0) || extra.amount > l.amount) throw new Error('Invalid amount')
    l.status = 'approved'; l.approvedAmount = Number(extra.amount)
  } else if (decision === 'decline') {
    l.status = 'declined'; l.declineReason = extra.reason ?? 'other'
  } else throw new Error('Unknown decision')
  l.decidedAt = new Date().toISOString()
  persist()
  return withFarmer(l)
}

// Only farmers who agreed to share their score are visible to the bank.
export async function getScoredFarmers() {
  await delay()
  return db.users.filter((u) => u.role === 'farmer' && u.shareScore).map((u) => ({ ...computeScore(u.id), farmer: who(u.id) })).sort((a, b) => b.total - a.total)
}

export async function getBankStats() {
  await delay(500)
  const apps = db.loans
  const sharers = db.users.filter((u) => u.role === 'farmer' && u.shareScore)
  const applicants = [...new Set(apps.map((l) => l.farmerId))]
  const avg = applicants.length ? Math.round(applicants.reduce((s, id) => s + computeScore(id).total, 0) / applicants.length) : 0
  return {
    pending: apps.filter((l) => l.status === 'submitted').length,
    approvedCount: apps.filter((l) => l.status === 'approved').length,
    approvedAmount: apps.filter((l) => l.status === 'approved').reduce((s, l) => s + l.approvedAmount, 0),
    sharingFarmers: sharers.length,
    averageScore: avg,
  }
}
