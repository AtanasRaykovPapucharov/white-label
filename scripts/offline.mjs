/* Runs after every web build (see quasar.config.js). Writes sw.js, which keeps
   the whole book on the device after the first visit – all three languages, the
   studio, the fonts – so a tunnel or a dead spot changes nothing. */
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : join(dir, e.name)))

export function writeServiceWorker(dir) {
  const files = walk(dir).map((f) => relative(dir, f).split(sep).join('/')).filter((f) => f !== 'sw.js' && !f.endsWith('.map')).sort()
  const hash = createHash('sha256')
  for (const f of files) hash.update(f).update(readFileSync(join(dir, f)))
  const version = hash.digest('hex').slice(0, 10)
  writeFileSync(join(dir, 'sw.js'), `const CACHE = 'white-label-${version}'
const FILES = ${JSON.stringify(['./', ...files.filter((f) => f !== 'index.html')])}

/* A redirect here means the hub's guard sent us elsewhere (no session). Such an answer
   must never be kept as the book: better no copy now than a wrong one for good. */
async function keep(cache, file) {
  const r = await fetch(file, { cache: file === './' ? 'reload' : 'default' })
  if (!r.ok || r.redirected) throw new Error('not kept: ' + file)
  await cache.put(file, r)
}
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => Promise.all(FILES.map((f) => keep(c, f))))))
self.addEventListener('activate', (e) =>
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('white-label-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  ),
)

/* The page itself: a fresh one if the network answers within three seconds, the
   kept one otherwise. Everything else has its version in its name: kept copy first. */
async function page(request) {
  const kept = await caches.match('./', { cacheName: CACHE })
  const fresh = fetch(request)
  if (!kept) return fresh
  fresh.catch(() => {})
  const late = new Promise((done) => setTimeout(done, 3000))
  const r = await Promise.race([fresh.catch(() => null), late])
  // пренасочване от пазача (вход от хъба / изтекла бисквитка) – към браузъра, не старата страница от кеша
  return r?.ok || r?.type === 'opaqueredirect' ? r : kept
}
self.addEventListener('fetch', (e) => {
  const { request } = e
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return
  if (request.mode === 'navigate') e.respondWith(page(request))
  else e.respondWith(caches.match(request).then((r) => r ?? fetch(request)))
})
`)
  return { version, files: files.length }
}
