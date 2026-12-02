// Page crawl: visits every route as each role in English and Bangla. Fails on error screens or console errors,
// and lists English words that remain visible in Bangla mode (expected: sample data such as addresses). Run: npm run test:pages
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
const as = { farmer: ['Farmer', 'কৃষক'], business: ['Business', 'ব্যবসায়ী'], bank: ['Bank officer', 'ব্যাংক কর্মকর্তা'], admin: ['Administrator', 'প্রশাসক'] }
const ROUTES = {
  farmer: ['/farmer', '/farmer/scan', '/farmer/weather', '/farmer/prices', '/farmer/products/new', '/farmer/products', '/farmer/credit', '/farmer/orders', '/farmer/messages', '/farmer/messages/c1', '/farmer/messages/c3'],
  bank: ['/bank', '/bank/farmers'],
  business: ['/business', '/business/products/p1', '/business/checkout/p1?qty=100', '/business/orders', '/business/orders/o4', '/business/insights', '/business/messages', '/business/messages/c4'],
  admin: ['/admin', '/admin/users', '/admin/orders', '/admin/disputes', '/admin/intelligence'],
}
const ALLOWED = /^(Karim|Begum|Islam|Jahan|Nusrat|Rahima|Abdul|Shahidul|GreenBasket|Supermarkets|Karwan|Bazar|Traders|Spice|Garden|Restaurants|Tejgaon|Dhaka|Agrabad|Chattogram|Distribution|Centre|Wholesale|Market|Central|Kitchen|Leaflet|OpenStreetMap|contributors|bKash|Nagad|rice|sacks|damp|smelled|musty|about|fifth|The|was|dry|and|graded|dispatch|Moisture|most|likely|came|from|rain|during|transit|Half|cauliflower|heads|were|rotten|arrival|test|Good|size|need|Need|potatoes|every|week|for|our|Gulshan|Dhanmondi|outlets|Please|please|share|your|number|pay|the|transport|cost|directly|Himsagar|mangoes|lassi|Grade|only|paddy|fully|store|two|months|Damp|sacks|About|smells|have|raise|dispute|arrived)$/
const leaks = {}
const logout = async () => { await click(/^(Log out|লগআউট)$/); await until(() => path() === '/', 'landing') }

for (const lang of ['en', 'bn']) {
  await act(async () => { await i18n.changeLanguage(lang) })
  for (const [role, [en, bn]] of Object.entries(as)) {
    await act(async () => { await router.navigate('/login') })
    await click(new RegExp(`^(${en}|${bn})`))
    await until(() => path() === `/${role}`, `${role} home`)
    for (const route of ROUTES[role]) {
      await act(async () => { await router.navigate(route) })
      await sleep(1700)
      const body = document.querySelector('main')?.textContent ?? ''
      const broken = /Something went wrong|কিছু একটা ভুল|Page not found/.test(document.body.textContent)
      const ok = path() === route.split('?')[0] && body.length > 40 && !broken
      if (!ok) { failures++; console.log(`FAIL  [${lang}] ${role} ${route}  path=${path()} broken=${broken} len=${body.length}`) }
      if (lang === 'bn') {
        const words = [...new Set((body.match(/[A-Za-z]{3,}/g) ?? []).filter((w) => !ALLOWED.test(w)))]
        if (words.length) leaks[`${role} ${route}`] = words
      }
    }
    await logout()
  }
}
console.log(failures ? `${failures} page(s) failed` : `PASS  visited ${Object.values(ROUTES).flat().length * 2} page views (EN + BN) as ${Object.keys(as).length} roles, no error screens`)
const entries = Object.entries(leaks)
console.log(entries.length ? '\nEnglish words visible in Bangla mode (review):' : '\nNo untranslated English words visible in Bangla mode')
entries.forEach(([k, v]) => console.log(`  ${k}: ${v.join(', ')}`))
console.log(errors.length ? `\n${errors.length} console error(s): ${errors.slice(0, 3).join(' | ')}` : 'PASS  no console errors')
process.exit(failures || errors.length ? 1 : 0)
