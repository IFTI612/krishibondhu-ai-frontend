// Bundles a test entry with esbuild (already installed with Vite) and runs it in Node.
// Usage: node scripts/run.mjs scripts/golden-path.mjs
import { build } from 'esbuild'
import { spawnSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

const entry = resolve(process.argv[2])
const outDir = resolve('node_modules/.cache/kb-test')
mkdirSync(outDir, { recursive: true })
const outfile = `${outDir}/out.mjs`

await build({
  entryPoints: [entry], outfile, bundle: true, platform: 'node', format: 'esm', jsx: 'automatic', logLevel: 'error',
  loader: { '.jsx': 'jsx', '.png': 'dataurl' }, external: ['jsdom'], supported: { 'top-level-await': true },
  banner: { js: "import { createRequire } from 'module'; const require = createRequire(import.meta.url);" },
  plugins: [{ name: 'css', setup: (b) => b.onLoad({ filter: /\.css$/ }, () => ({ contents: '', loader: 'js' })) }],
})
const r = spawnSync('node', ['--no-warnings', outfile], { stdio: 'inherit' })
process.exit(r.status ?? 1)
