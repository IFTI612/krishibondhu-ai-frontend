// i18n audit: key parity (en vs bn), keys used in code but missing, untranslated Bangla values,
// and JSX text that bypasses t(). Run: npm run check:i18n  (exit code 1 on missing keys or parity gaps)
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

// fileURLToPath (not URL.pathname) so Windows drive letters and spaces in the path work.
const root = fileURLToPath(new URL('../src', import.meta.url))
const load = (l) => JSON.parse(readFileSync(join(root, 'i18n', `${l}.json`), 'utf8'))
const flat = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' ? flat(v, `${p}${k}.`) : [[`${p}${k}`, v]]))
const en = Object.fromEntries(flat(load('en')))
const bn = Object.fromEntries(flat(load('bn')))
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p] })
const files = walk(root).filter((f) => /\.(jsx?|js)$/.test(f))

let failed = false
const section = (title, items) => { console.log(`\n${title}: ${items.length}`); items.slice(0, 40).forEach((i) => console.log('  ' + i)); if (items.length > 40) console.log(`  ... ${items.length - 40} more`) }

// 1. parity
const miss = (a, b, tag) => Object.keys(a).filter((k) => !(k in b)).map((k) => `${tag} ${k}`)
const parity = [...miss(en, bn, 'missing in bn:'), ...miss(bn, en, 'missing in en:')]
section('Key parity gaps', parity); if (parity.length) failed = true

// 2. keys used in code
const has = (k) => k in en || `${k}_other` in en || Object.keys(en).some((e) => e.startsWith(`${k}.`))
const missing = []
for (const f of files) {
  const src = readFileSync(f, 'utf8')
  for (const m of src.matchAll(/\bt\(\s*(['"`])([^'"`]+)\1/g)) {
    const key = m[2]
    if (key.includes('${')) { const prefix = key.split('${')[0]; if (prefix && !Object.keys(en).some((e) => e.startsWith(prefix))) missing.push(`${relative(root, f)}: ${key}`) }
    else if (/^[a-z][\w]*\.[\w.]+$/i.test(key) && !has(key)) missing.push(`${relative(root, f)}: ${key}`)
  }
  for (const m of src.matchAll(/(?:label|titleKey|key)\s*[:=]\s*['"]((?:nav|common|roles|status)\.[\w.]+)['"]/g)) if (!has(m[1])) missing.push(`${relative(root, f)}: ${m[1]}`)
}
section('Keys used in code but not defined', missing); if (missing.length) failed = true

// 3. untranslated Bangla values (identical to English)
const same = Object.keys(en).filter((k) => bn[k] === en[k] && /[A-Za-z]{3,}/.test(en[k]))
section('Bangla value identical to English (review: brand names are fine)', same.map((k) => `${k} = "${en[k]}"`))

// 4. hardcoded JSX text
const hard = []
for (const f of files.filter((x) => x.endsWith('.jsx'))) {
  const src = readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\{\/\*[\s\S]*?\*\/\}/g, '')
  for (const m of src.matchAll(/>\s*([A-Za-z][A-Za-z ,.'!?-]{2,})\s*</g)) if (!/^(return|else)\b/.test(m[1])) hard.push(`${relative(root, f)}: "${m[1].trim()}"`)
  for (const m of src.matchAll(/(?:placeholder|aria-label|title|alt)="([A-Za-z][^"{}]{2,})"/g)) hard.push(`${relative(root, f)}: attr "${m[1]}"`)
}
section('Possible hardcoded visible text', hard)

console.log(failed ? '\nFAILED' : '\nOK: no missing keys, en/bn in parity')
process.exit(failed ? 1 : 0)
