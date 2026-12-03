// Opens every page of every role in English and Bangla, at phone and desktop widths, in headless Chrome or Edge.
// Fails when a page is wider than the screen, shows the error screen, or logs a console error.
//   npm run build && npm run test:layout                        checks at 360, 390 and 1440 px
//   npm run test:layout -- --widths 390,1440 --shots <folder>   also saves a full-page screenshot of every view
// Needs Node 22+ (built-in WebSocket) and Chrome or Edge (set CHROME_PATH to use another browser).
// Serves the built dist/ folder with `vite preview` unless BASE_URL points at a running app.
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const arg = (name, fallback) => { const i = process.argv.indexOf(`--${name}`); return i > 1 ? process.argv[i + 1] : fallback }
const WIDTHS = arg('widths', '360,390,1440').split(',').map(Number)
const SHOTS = arg('shots', null)
const BASE = process.env.BASE_URL || 'http://127.0.0.1:4173'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const en = JSON.parse(readFileSync('src/i18n/en.json', 'utf8'))
const bn = JSON.parse(readFileSync('src/i18n/bn.json', 'utf8'))
const ERROR_TEXT = [en.common.errorTitle, bn.common.errorTitle]

// Every route in src/routes/router.jsx. c2 is a chat of the demo farmer, c1 a chat of the demo business.
const PAGES = {
  public: ['/', '/login', '/no-such-page'],
  farmer: ['/farmer', '/farmer/orders', '/farmer/messages', '/farmer/messages/c2', '/farmer/credit', '/farmer/prices',
    '/farmer/scan', '/farmer/products', '/farmer/products/new', '/farmer/weather'],
  business: ['/business', '/business/products/p1', '/business/checkout/p1', '/business/orders', '/business/orders/o1',
    '/business/messages', '/business/messages/c1', '/business/insights'],
  bank: ['/bank', '/bank/farmers'],
  admin: ['/admin', '/admin/users', '/admin/orders', '/admin/disputes', '/admin/intelligence'],
}

function findBrowser() {
  const pf = process.env.PROGRAMFILES || 'C:\\Program Files'
  const pf86 = process.env['PROGRAMFILES(X86)'] || 'C:\\Program Files (x86)'
  const local = process.env.LOCALAPPDATA || ''
  return [process.env.CHROME_PATH, join(pf, 'Google/Chrome/Application/chrome.exe'), join(pf86, 'Google/Chrome/Application/chrome.exe'),
    join(local, 'Google/Chrome/Application/chrome.exe'), join(pf86, 'Microsoft/Edge/Application/msedge.exe'),
    join(pf, 'Microsoft/Edge/Application/msedge.exe'), '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => p && existsSync(p))
}

let server = null
let chrome = null
let ws = null
const profile = join(tmpdir(), `kb-check-layout-${process.pid}`)
const report = { views: 0, wide: [], broken: [], errors: [] }
let current = 'start'

async function startServer() {
  if (process.env.BASE_URL) return
  if (!existsSync('dist/index.html')) throw new Error('no dist/ folder: run npm run build first')
  // A preview left over from an interrupted run would serve an old build, so refuse to measure it.
  if (await fetch(BASE).then(() => true, () => false)) throw new Error(`something already answers on ${BASE} (an old vite preview?): stop it first`)
  server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', '4173', '--strictPort', '--host', '127.0.0.1'], { stdio: 'ignore' })
  for (let i = 0; i < 80; i++) {
    try { if ((await fetch(BASE)).ok) return } catch { /* not up yet */ }
    await sleep(250)
  }
  throw new Error(`vite preview did not start on ${BASE}`)
}

async function startBrowser() {
  const exe = findBrowser()
  if (!exe) throw new Error('no Chrome or Edge found: set CHROME_PATH')
  const port = 9300 + (process.pid % 500)
  chrome = spawn(exe, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--no-first-run',
    '--no-default-browser-check', '--disable-gpu', '--hide-scrollbars', '--mute-audio', 'about:blank'], { stdio: 'ignore' })
  let target = null
  for (let i = 0; i < 80 && !target; i++) {
    try { target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page') } catch { /* not up yet */ }
    if (!target) await sleep(250)
  }
  if (!target) throw new Error('the browser did not open a debugging port')
  ws = new WebSocket(target.webSocketDebuggerUrl)
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject })
}

let id = 0
const pending = new Map()
function listen() {
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data)
    if (m.id && pending.has(m.id)) {
      const p = pending.get(m.id)
      pending.delete(m.id)
      if (m.error) p.reject(new Error(m.error.message)); else p.resolve(m.result)
      return
    }
    if (m.method === 'Runtime.exceptionThrown') report.errors.push(`${current}: ${m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text}`)
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') report.errors.push(`${current}: ${m.params.args.map((a) => a.value ?? a.description).join(' ')}`)
  }
}
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const n = ++id
  pending.set(n, { resolve, reject })
  ws.send(JSON.stringify({ id: n, method, params }))
})
const evaluate = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result.value
const until = async (expression, ms = 15000) => {
  const start = Date.now()
  while (Date.now() - start < ms) {
    if (await evaluate(`Boolean(${expression})`)) return true
    await sleep(150)
  }
  return false
}

// Waits for the page to load, its loading skeletons and spinners to go, and its fonts to be ready.
async function go(path) {
  await send('Page.navigate', { url: BASE + path })
  await sleep(300)
  await until(`document.readyState === 'complete'`)
  await until(`!document.querySelector('.animate-pulse, .animate-spin')`, 8000)
  await evaluate('document.fonts.ready.then(() => true)')
  await sleep(400)
}
const setLang = (lang) => evaluate(`localStorage.setItem('kb-lang', JSON.stringify({ state: { lang: '${lang}' }, version: 0 }))`)
const logOut = () => evaluate(`Object.keys(localStorage).filter((k) => k !== 'kb-lang').forEach((k) => localStorage.removeItem(k))`)

// Signs in through the role buttons on the login page, as a visitor would (the page must be in English).
async function signIn(role) {
  await go('/login')
  const name = JSON.stringify(en.roles[role])
  await evaluate(`(() => { const b = [...document.querySelectorAll('button, a')].find((e) => e.textContent.trim().startsWith(${name})); if (b) b.click(); return Boolean(b) })()`)
  if (!(await until(`location.pathname.startsWith('/${role}')`))) throw new Error(`could not sign in as ${role}`)
}

async function shot(width, file) {
  const { cssContentSize } = await send('Page.getLayoutMetrics')
  const height = Math.min(Math.ceil(cssContentSize.height), 12000)
  const { data } = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width, height, scale: 1 } })
  writeFileSync(join(SHOTS, file), Buffer.from(data, 'base64'))
}

async function checkAll() {
  await send('Page.enable')
  await send('Runtime.enable')
  if (SHOTS) mkdirSync(SHOTS, { recursive: true })
  for (const width of WIDTHS) {
    const phone = width < 768
    await send('Emulation.setDeviceMetricsOverride', { width, height: phone ? 800 : 900, deviceScaleFactor: 1, mobile: phone })
    for (const [role, paths] of Object.entries(PAGES)) {
      await go('/')
      await logOut()
      await setLang('en')
      if (role !== 'public') await signIn(role)
      for (const lang of ['en', 'bn']) {
        await setLang(lang)
        for (const path of paths) {
          current = `${width}px ${lang} ${path}`
          await go(path)
          report.views++
          const r = await evaluate(`({ w: document.documentElement.scrollWidth, err: ${JSON.stringify(ERROR_TEXT)}.some((t) => document.body.innerText.includes(t)) })`)
          if (r.w > width) report.wide.push(`${current}: the page is ${r.w}px wide`)
          if (r.err) report.broken.push(`${current}: error screen`)
          if (SHOTS) await shot(width, `${width}-${lang}-${path === '/' ? 'landing' : path.slice(1).replaceAll('/', '-')}.png`)
        }
      }
    }
  }
}

let failed = true
try {
  await startServer()
  await startBrowser()
  listen()
  await checkAll()
  const problems = [...report.wide, ...report.broken, ...report.errors]
  for (const p of problems.slice(0, 30)) console.log(`FAIL  ${p}`)
  console.log(`${problems.length ? 'FAIL' : 'PASS'}  ${report.views} page views at ${WIDTHS.join(', ')} px (English and Bangla): ` +
    `${report.wide.length} wider than the screen, ${report.broken.length} error screens, ${report.errors.length} console errors` +
    (SHOTS ? `; screenshots in ${SHOTS}` : ''))
  failed = problems.length > 0
} catch (e) {
  console.log(`ERROR ${e.message} (at ${current})`)
} finally {
  ws?.close()
  chrome?.kill()
  server?.kill()
  await sleep(500)
  try { rmSync(profile, { recursive: true, force: true }) } catch { /* the browser may still hold a lock */ }
}
process.exit(failed ? 1 : 0)
