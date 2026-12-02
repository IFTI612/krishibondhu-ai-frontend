// API-level golden path (no browser): farmer lists -> business orders and pays -> farmer accepts and ships ->
// business confirms -> admin sees it. Also covers disputes, verification, status guards and the mock AI.
// Run: npm run test:golden
import './stub-storage.mjs'

const { useAuthStore } = await import('../src/store/useAuthStore.js')
const A = await import('../src/api/auth.js')
const P = await import('../src/api/products.js')
const O = await import('../src/api/orders.js')
const D = await import('../src/api/disease.js')
const AD = await import('../src/api/admin.js')
const C = await import('../src/api/credit.js')
const PR = await import('../src/api/prices.js')
const W = await import('../src/api/weather.js')

let failures = 0
const check = (name, cond, extra = '') => { console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? `  (${extra})` : ''}`); if (!cond) failures++ }
const as = async (role) => useAuthStore.getState().login(await A.login(role))

await as('admin')
const before = await AD.getAdminStats()

await as('farmer')
const scoreBefore = await C.getCreditScore()
check('0 farmer starts with a KrishiScore in the Very good band', scoreBefore.total === 780 && scoreBefore.band === 'veryGood' && scoreBefore.limit === 75000, `${scoreBefore.total}`)
const product = await P.addProduct({ crop: 'potato', quantityKg: 1000, pricePerKg: 31, harvestDate: '2026-11-25', district: 'Rajshahi', quality: 'A' })
check('1 farmer adds a potato listing', product.status === 'active' && product.farmerId === 'f1')
check('1b it appears in farmer My Products', (await P.getMyProducts())[0].id === product.id)

await as('business')
check('2 business finds the new listing in Browse', (await P.getProducts({ q: 'potato' })).some((p) => p.id === product.id))
const order = await O.createOrder({ productId: product.id, quantityKg: 200, address: 'GreenBasket DC, Tejgaon, Dhaka', paymentMethod: 'bKash' })
check('2b order placed, payment held in escrow', order.status === 'requested' && order.escrow === 'held' && order.total === 6200)
check('2c stock reduced', (await P.getProduct(product.id)).quantityKg === 800)

await as('farmer')
check('3 farmer sees the request', (await O.getOrders({ role: 'farmer' })).some((o) => o.id === order.id && o.status === 'requested'))
let o = await O.updateOrderStatus(order.id, 'accepted')
check('3b accept moves a pre-paid order straight to paid', o.status === 'paid')
await O.updateOrderStatus(order.id, 'accepted')
check('3c double accept is ignored (no duplicate timeline entries)', (await O.getOrder(order.id)).timeline.filter((t) => t.status === 'accepted').length === 1)
o = await O.updateOrderStatus(order.id, 'shipped')
check('3d marked shipped, vehicle on route', o.status === 'shipped' && o.vehicle && o.progress > 0)

await as('business')
o = await O.updateTracking(order.id, 1)
o = await O.updateOrderStatus(order.id, 'confirmed')
check('4 business confirms delivery, escrow released', o.status === 'confirmed' && o.escrow === 'released')
check('4b timeline is complete', o.timeline.map((t) => t.status).join('>') === 'requested>accepted>paid>shipped>delivered>confirmed')

await as('admin')
const after = await AD.getAdminStats()
check('5 admin sees the order', (await O.getOrders({ role: 'admin' })).some((x) => x.id === order.id))
check('5b stats updated', after.totalOrders === before.totalOrders + 1 && after.gmv === before.gmv + 6200 && after.activeListings === before.activeListings + 1)
check('5c platform revenue is 3% of GMV', after.platformRevenue === Math.round(after.gmv * 0.03), `${after.platformRevenue}`)

// KrishiScore + small loan
await as('farmer')
const scoreAfter = await C.getCreditScore()
check('4c score rises after a confirmed order', scoreAfter.total > scoreBefore.total, `${scoreBefore.total} -> ${scoreAfter.total}`)
check('4d score is the sum of its 7 categories (max 1000)', scoreAfter.categories.length === 7 && scoreAfter.categories.reduce((s, c) => s + c.points, 0) === scoreAfter.total && scoreAfter.categories.reduce((s, c) => s + c.max, 0) === 1000)
check('4e band limits: building has no loan, excellent up to 1 lakh', C.computeScore('f3').limit === 0 && C.BANDS[4].limit === 100000)
await as('bank')
check('4f bank cannot see a farmer who has not shared their score', !(await C.getScoredFarmers()).some((s) => s.farmerId === 'f1'))
await as('farmer')
let tooMuch = false; try { await C.applyForLoan({ amount: 90000, purpose: 'inputs', months: 6 }) } catch { tooMuch = true }
check('5d application above the band limit is refused', tooMuch)
const loan = await C.applyForLoan({ amount: 20000, purpose: 'irrigation', months: 6 })
check('5e farmer applies; application stores a score snapshot', loan.status === 'submitted' && loan.snapshot.total === scoreAfter.total)
let twice = false; try { await C.applyForLoan({ amount: 5000, purpose: 'inputs', months: 3 }) } catch { twice = true }
check('5f second application while one is pending is refused', twice)
await as('bank')
check('5g applying shared the score: bank now sees the farmer', (await C.getScoredFarmers()).some((s) => s.farmerId === 'f1'))
const apps = await C.getLoanApplications()
check('5h bank queue lists it first with the live score', apps[0].id === loan.id && apps[0].score.total === scoreAfter.total && apps[0].farmer.name === 'Abdul Karim')
const decided = await C.decideLoan(loan.id, 'approve', { amount: 15000 })
check('5i bank approves a smaller amount', decided.status === 'approved' && decided.approvedAmount === 15000)
await C.decideLoan(loan.id, 'decline', { reason: 'other' })
check('5j a decided application cannot be changed', (await C.getLoanApplications()).find((l) => l.id === loan.id).status === 'approved')
await as('farmer')
check('5k farmer sees the approval', (await C.getMyLoans())[0].approvedAmount === 15000)
const stats = await C.getBankStats()
check('5l bank stats count the approval', stats.approvedCount === 1 && stats.approvedAmount === 15000)
await C.setScoreSharing(false)
await as('bank')
check('5m farmer can switch sharing off again', !(await C.getScoredFarmers()).some((s) => s.farmerId === 'f1'))

// disputes
await as('business')
const dispute = await O.raiseDispute('o5', 'quality', 'Half of the cauliflower was rotten on arrival.')
check('6 dispute raised, order disputed', dispute.status === 'open' && (await O.getOrder('o5')).status === 'disputed')
await as('admin')
await AD.resolveDispute(dispute.id, 'refund_buyer')
const o5 = await O.getOrder('o5')
check('6b refund resolves the dispute and updates the order', o5.status === 'refunded' && o5.escrow === 'refunded')
await AD.resolveDispute('d1', 'release_farmer')
check('6c release resolves the seeded dispute', (await O.getOrder('o7')).escrow === 'released')

// verification
const users = await AD.getUsers()
const f3 = users.find((u) => u.id === 'f3')
await AD.verifyUser('f3', !f3.verified)
check('7 verify toggles a user', (await AD.getUsers()).find((u) => u.id === 'f3').verified === !f3.verified)

// mock AI
const a = await D.detectDisease({ name: 'IMG_2031.jpg', size: 204800 })
const b = await D.detectDisease({ name: 'IMG_2031.jpg', size: 204800 })
check('8 disease detection is repeatable', a.disease.key === b.disease.key && a.confidence === b.confidence, `${a.disease.key} ${a.confidence}%`)
const low = await D.detectDisease({ name: 'wilt.jpg', size: 5 })
check('8b low confidence triggers retake state', low.lowConfidence === true && low.confidence < 60)
check('8c returns 3 predictions with Bangla names', a.predictions.length === 3 && a.predictions.every((p) => p.nameBn))
const f = await PR.getForecast('tomato')
check('9 forecast is flagged as AI with a band', f.aiForecast === true && f.points.length === 7 && f.points.every((p) => p.low < p.price && p.price < p.high))
const p30 = await PR.getPrices('potato')
check('9b 30 days of history, potato up ~8%', p30.history.length === 30 && Math.abs(p30.changePct - 8.1) < 0.2, `${p30.changePct}%`)
const w = await W.getWeather('Rajshahi')
check('9c weather has 5 days and rule-based advice', w.days.length === 5 && w.advice.length > 0)

// persistence
check('10 state is persisted to sessionStorage', sessionStorage.getItem('kb-db-v2').includes(order.id))

console.log(failures ? `\n${failures} check(s) FAILED` : '\nAll golden-path API checks passed')
process.exit(failures ? 1 : 0)
