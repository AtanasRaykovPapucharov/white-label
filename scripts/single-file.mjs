/* npm run build:single → play/white-label.html
   The whole book in one file: open it with a double click, no server needed. */
import { spawnSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const run = spawnSync('npx', ['quasar', 'build'], { stdio: 'inherit', shell: true, env: { ...process.env, SINGLE: '1' } })
if (run.status) process.exit(run.status)

const dir = 'dist/single'
const file = (p) => readFileSync(join(dir, p.replace(/^\.\//, '')), 'utf8')
let html = readFileSync(join(dir, 'index.html'), 'utf8')
let script = ''
html = html
  .replace(/<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/, (m, src) => ((script = file(src).replaceAll('</script', '<\\/script')), ''))
  .replace(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g, (m, href) => `<style>${file(href)}</style>`)
  .replace(/<link rel=("?)manifest\1[^>]*>/, '')
  .replace(/<link rel=("?)apple-touch-icon\1[^>]*>/, '')
  .replace(/href=("?)icons\/record\.svg\1/, () => `href="data:image/svg+xml,${encodeURIComponent(readFileSync('public/icons/record.svg', 'utf8'))}"`)
  .replace('</body>', () => `<script type="module">${script}</script></body>`)
mkdirSync('play', { recursive: true })
writeFileSync('play/white-label.html', html)
console.log(`play/white-label.html, ${(html.length / 1e6).toFixed(1)} MB`)
