// Full-app golden path in a simulated browser (jsdom): the real router, layouts, pages and mock API.
// Login as each role in turn and drive the UI exactly like the demo script. Run: npm run test:ui
import { JSDOM } from 'jsdom'

const dom = new JSDOM('<!doctype html><html lang="en"><body><div id="root"></div></body></html>', { pretendToBeVisual: true, url: 'http://localhost/' })
for (const k of ['window', 'document', 'navigator', 'HTMLElement', 'HTMLInputElement', 'HTMLSelectElement', 'HTMLTextAreaElement', 'Node', 'Element', 'SVGElement', 'getComputedStyle', 'requestAnimationFrame', 'cancelAnimationFrame', 'MutationObserver', 'Image', 'localStorage', 'sessionStorage', 'history', 'location']) {
  try { globalThis[k] = dom.window[k] } catch { Object.defineProperty(globalThis, k, { value: dom.window[k], configurable: true }) }
}
// Older jsdom has no SVG geometry API; Leaflet feature-detects it to decide whether it can draw route lines. Real browsers have it.
if (!dom.window.SVGSVGElement.prototype.createSVGRect) dom.window.SVGSVGElement.prototype.createSVGRect = () => ({})
globalThis.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} }
globalThis.IS_REACT_ACT_ENVIRONMENT = true
dom.window.scrollTo = () => {}

const errors = []
console.error = (...a) => { const m = String(a[0]); if (!/ResponsiveContainer|width\(0\)|not wrapped in act|getInitialState/.test(m)) errors.push(m.slice(0, 160)) }
console.warn = () => {}

const React = (await import('react')).default
const { createRoot } = await import('react-dom/client')
const { act } = await import('react')
const { RouterProvider } = await import('react-router-dom')
const { QueryClient, QueryClientProvider } = await import('@tanstack/react-query')
const i18n = (await import('../src/i18n')).default
const { ToastProvider } = await import('../src/components/Toast')
const router = (await import('../src/routes/router.jsx')).default
const { getAdminStats } = await import('../src/api/admin')
const { fmtBDT } = await import('../src/lib/format')
const seedOrders = (await import('../src/mocks/orders')).default

const qc = new QueryClient({ defaultOptions: { queries: { retry: 0, refetchOnWindowFocus: false, staleTime: 0 } } })
const root = createRoot(document.getElementById('root'))
await act(async () => { root.render(<QueryClientProvider client={qc}><ToastProvider><RouterProvider router={router} /></ToastProvider></QueryClientProvider>) })

// ---------- helpers ----------
const txt = () => document.body.textContent
const path = () => router.state.location.pathname
const sleep = (ms) => act(async () => { await new Promise((r) => setTimeout(r, ms)) })
const until = async (cond, what, timeout = 9000) => {
  const start = Date.now()
  while (Date.now() - start < timeout) { if (cond()) return true; await sleep(100) }
  throw new Error(`Timed out waiting for: ${what}\n  path=${path()}\n  page: ${txt().replace(/\s+/g, ' ').slice(0, 300)}`)
}
const clickables = () => [...document.querySelectorAll('button, a, [role=tab]')].filter((e) => !e.disabled)
const find = (re, scope = document) => [...scope.querySelectorAll('button, a, [role=tab]')].filter((e) => re.test(e.textContent.trim()) && !e.disabled)
const click = async (re, nth = 0) => {
  await until(() => find(re).length > nth, `a clickable matching ${re}`)
  await act(async () => { find(re)[nth].click() })
}
const setValue = async (el, value) => {
  const proto = el instanceof dom.window.HTMLSelectElement ? dom.window.HTMLSelectElement.prototype : el instanceof dom.window.HTMLTextAreaElement ? dom.window.HTMLTextAreaElement.prototype : dom.window.HTMLInputElement.prototype
  await act(async () => {
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, value)
    el.dispatchEvent(new dom.window.Event('input', { bubbles: true }))
    el.dispatchEvent(new dom.window.Event('change', { bubbles: true }))
  })
}
let failures = 0
const check = (name, cond, extra = '') => { console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? `  (${extra})` : ''}`); if (!cond) failures++ }
const logout = async () => { await click(/^Log out$/); await until(() => path() === '/', 'redirect to landing after logout') }
const loginAs = async (label, home) => {
  await act(async () => { await router.navigate('/login') })
  await click(new RegExp(`^${label}`))
  await until(() => path() === home, `redirect to ${home}`)
}

// ---------- 1. landing + login + role protection ----------
check('0 landing renders the tagline', /Grow Smarter\./.test(txt()) && /Sell Better\./.test(txt()))
await click(/^Get started$/)
await until(() => path() === '/login', 'login page')
check('0b login shows four role cards', find(/^(Farmer|Business|Bank officer|Administrator)/).length >= 4)

// ---------- 2. FARMER: add product ----------
await click(/^Farmer/)
await until(() => path() === '/farmer', 'farmer dashboard')
await until(() => /Abdul Karim/.test(txt()), 'greeting')
check('1 farmer dashboard greets the farmer', /Good (morning|afternoon|evening), Abdul Karim/.test(txt()))
await act(async () => { await router.navigate('/business') })
check('1b wrong-role route redirects back to the farmer dashboard', path() === '/farmer')
await click(/^Add product$/)
await until(() => path() === '/farmer/products/new', 'add product page')
await until(() => document.querySelectorAll('#crop option').length > 5, 'crop options')
await click(/^List product$/)
check('1c empty form shows validation errors', (document.querySelectorAll('[role=alert]').length >= 3))
await setValue(document.querySelector('#crop'), 'potato')
await setValue(document.querySelector('#qty'), '800')
await setValue(document.querySelector('#price'), '33')
await click(/^List product$/)
await until(() => path() === '/farmer/products', 'redirect to My Products', 12000)
await until(() => /800 kg available/.test(txt()), 'new listing in My Products')
check('1d new potato listing (800 kg at ৳33) appears in My Products', /Potato/.test(txt()) && /৳33/.test(txt()))
await logout()

// ---------- 3. BUSINESS: browse, order, pay ----------
await loginAs('Business', '/business')
await until(() => document.querySelectorAll('a[href^="/business/products/"]').length >= 5, 'product cards')
const cards = [...document.querySelectorAll('a[href^="/business/products/"]')]
check('2 business Browse shows the new listing first (newest)', /Potato/.test(cards[0].textContent) && /৳33/.test(cards[0].textContent), `${document.querySelectorAll('a[href^="/business/products/"]').length} listings`)
await act(async () => { cards[0].click() })
await until(() => /^\/business\/products\//.test(path()), 'product detail')
await until(() => find(/^Place order$/).length > 0, 'Place order button')
check('2b detail shows farmer card and live total', /Abdul Karim/.test(txt()) && /৳3,300/.test(txt()))
await click(/^Place order$/)
await until(() => /^\/business\/checkout\//.test(path()), 'checkout')
await until(() => find(/^Pay ৳3,300/).length > 0, 'pay button')
await click(/^Pay ৳3,300/)
await click(/^Confirm payment$/)
await until(() => /Connecting to bKash|Verifying payment|Securing funds/.test(txt()), 'processing animation')
check('2c mock payment shows the processing animation', true)
await until(() => /Order placed/.test(txt()), 'success screen', 12000)
check('2d success screen: payment held in escrow until delivery confirmed', /Payment held in escrow until delivery confirmed/.test(txt()))
await click(/^View order$/)
await until(() => path() === '/business/orders', 'business orders')
await until(() => /Potato/.test(txt()), 'orders list')
check('2e order appears with escrow badge', /Held in escrow/.test(txt()))
await logout()

// ---------- 4. FARMER: accept + ship ----------
await loginAs('Farmer', '/farmer')
await click(/^Orders$/)
await until(() => path() === '/farmer/orders', 'farmer orders')
await until(() => find(/^Accept$/).length > 0, 'incoming request')
check('3 farmer sees the new request with Accept / Reject', find(/^Reject$/).length > 0)
const requestsBefore = find(/^Accept$/).length
await click(/^Accept$/)
await until(() => /Order accepted/.test(txt()), 'accept toast')
await until(() => find(/^Accept$/).length === requestsBefore - 1, 'request list refreshed')
await click(/^Active/)
const potatoCard = () => [...document.querySelectorAll('li')].find((li) => /Potato/.test(li.textContent) && /৳33/.test(li.textContent) && find(/^Mark as shipped$/, li).length)
await until(() => potatoCard(), 'ship button on the new potato order')
await act(async () => { find(/^Mark as shipped$/, potatoCard())[0].click() })
await until(() => /Order marked as shipped/.test(txt()), 'ship toast')
check('3b farmer accepted and marked shipped', true)
await logout()

// ---------- 5. BUSINESS: track + confirm ----------
await loginAs('Business', '/business')
await click(/^Orders$/)
await until(() => path() === '/business/orders', 'orders')
await until(() => find(/^Track order$/).length > 0, 'track link')
await click(/^Track order$/)
await until(() => /^\/business\/orders\/o-/.test(path()), 'tracking page')
await until(() => /Your order is on the way/.test(txt()), 'shipped hint')
await until(() => document.querySelector('.leaflet-container'), 'Leaflet map', 12000)
await sleep(300)
check('4 tracking page: map with origin, destination and moving vehicle', document.querySelectorAll('.kb-pin').length === 3)
check('4b Confirm Delivery is locked until arrival', find(/^Confirm delivery$/).length === 0)
await click(/Skip to arrival/)
await until(() => find(/^Confirm delivery$/).length > 0, 'confirm unlocked', 12000)
await click(/^Confirm delivery$/)
await until(() => document.querySelector('[role=dialog]'), 'confirm dialog')
await act(async () => { find(/^Confirm delivery$/, document.querySelector('[role=dialog]'))[0].click() })
await until(() => /Payment was released to the farmer/.test(txt()), 'confirmed', 12000)
check('4c delivery confirmed, payment released', /Delivery confirmed/.test(txt()))
await logout()

// ---------- 5b. FARMER: KrishiScore + small loan ----------
await loginAs('Farmer', '/farmer')
await until(() => /KrishiScore/.test(txt()) && /Very good/.test(txt()), 'credit teaser on the dashboard')
const scoreOf = () => Number(document.querySelector('[role=img][aria-label*="points"]')?.getAttribute('aria-label').match(/^\d+/)?.[0] ?? 0)
await click(/^KrishiScore$/)
await until(() => path() === '/farmer/credit', 'credit page')
await until(() => scoreOf() > 0, 'score gauge')
check('5b KrishiScore rose above its starting 780 after the delivered order', scoreOf() > 780, `score ${scoreOf()}`)
check('5c page shows breakdown, tips and an indicative limit', /How your points add up/.test(txt()) && /Ways to earn more points/.test(txt()) && /৳75,000/.test(txt()))
await click(/^Apply for a small loan$/)
await until(() => document.querySelector('#loan-amount'), 'loan form')
await click(/^Send application$/)
check('5d consent is required before applying', /Please agree to share your score/.test(txt()))
await act(async () => { document.querySelector('#loan-consent').click() })
await click(/^Send application$/)
await until(() => /Application sent to the bank/.test(txt()), 'application toast', 12000)
await until(() => /Under review/.test(txt()), 'application listed')
check('5e application appears as Under review', true)
await logout()

await loginAs('Bank officer', '/bank')
await until(() => /Loan applications/.test(txt()) && find(/^Review$/).length >= 2, 'bank queue')
check('5f bank queue shows the new application and the seeded one', /Abdul Karim/.test(txt()) && /Rahima Begum/.test(txt()))
await click(/^Review$/)
await until(() => document.querySelector('[role=dialog]') && /How your points add up/.test(document.querySelector('[role=dialog]').textContent), 'score report drawer')
check('5g drawer shows the full score report', /Order summary/.test(document.querySelector('[role=dialog]').textContent))
await act(async () => { find(/^Approve$/, document.querySelector('[role=dialog]'))[0].click() })
await until(() => document.querySelector('#approve-amount'), 'approve form')
await act(async () => { [...document.querySelectorAll('[role=dialog] button')].filter((b) => /^Approve$/.test(b.textContent.trim())).pop().click() })
await until(() => /Loan approved/.test(txt()), 'approval toast', 12000)
check('5h bank approves the loan', true)
await act(async () => { await router.navigate('/bank/farmers') })
await until(() => /Farmer scores/.test(txt()) && document.querySelectorAll('tbody tr').length >= 3, 'farmer scores table')
check('5i Farmer scores lists farmers who share (now 3 incl. the applicant)', document.querySelectorAll('tbody tr').length === 3)
await logout()

await loginAs('Farmer', '/farmer')
await act(async () => { await router.navigate('/farmer/credit') })
await until(() => /Approved: ৳10,000/.test(txt()), 'approved loan on the farmer page', 12000)
check('5j farmer sees the approved loan', true)
await logout()

// ---------- 6. ADMIN ----------
await loginAs('Administrator', '/admin')
const stats = await getAdminStats()
await until(() => /Platform overview/.test(txt()) && /Total users/.test(txt()), 'overview', 12000)
await until(() => txt().includes(fmtBDT(stats.gmv, 'en')), 'GMV on screen')
check('5 overview shows updated stats', txt().includes(fmtBDT(stats.gmv, 'en')) && txt().includes(fmtBDT(stats.platformRevenue, 'en')), `GMV ${fmtBDT(stats.gmv, 'en')}, revenue ${fmtBDT(stats.platformRevenue, 'en')}`)
check('5b orders total is seeded + 1 new', stats.totalOrders === seedOrders.length + 1, `${stats.totalOrders}`)
await click(/^Orders$/)
await until(() => path() === '/admin/orders', 'admin orders')
await until(() => document.querySelectorAll('tbody tr').length >= seedOrders.length + 1, 'all order rows')
check('5c admin Orders lists the order as Confirmed', [...document.querySelectorAll('tbody tr')].some((r) => /Potato/.test(r.textContent) && /Confirmed/.test(r.textContent)))

// ---------- 7. language + refresh safety ----------
await click(/^বাংলা$/)
await until(() => document.documentElement.lang === 'bn', 'Bangla language')
check('6 language toggle switches the whole UI to Bangla', /সব অর্ডার/.test(txt()) && find(/^লগআউট$/).length > 0)
await click(/^EN$/)
await until(() => document.documentElement.lang === 'en', 'English language')
const persisted = JSON.parse(sessionStorage.getItem('kb-db-v2'))
check('7 mock data is persisted for refresh safety', persisted.orders.length === seedOrders.length + 1 && persisted.products.length === 15 && persisted.loans.length === 3)

check('8 no console errors during the whole run', errors.length === 0, errors.slice(0, 2).join(' | '))
console.log(failures ? `\n${failures} check(s) FAILED` : '\nFull-app golden path passed')
process.exit(failures ? 1 : 0)
