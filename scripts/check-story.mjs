/* npm run check-story
   1. every scene has matching text in all three languages
   2. the interface has the same strings in all three languages
   3. thousands of random readings: no dead ends, every scene and ending reached */
import { SCENES, ENDINGS, CHAPTERS, SECRETS } from '../src/story/book.js'
import * as E from '../src/story/engine.js'
import bg from '../src/story/content/bg.js'
import en from '../src/story/content/en.js'
import es from '../src/story/content/es.js'
import { CHAPTER_NAMES } from '../src/hub.js'
import uiBg from '../src/i18n/bg.js'
import uiEn from '../src/i18n/en.js'
import uiEs from '../src/i18n/es.js'

const books = { bg, en, es }
const errors = []
const shape = (p) => (typeof p === 'string' ? 'text' : `if ${JSON.stringify(p.if)}`)

for (const [lang, book] of Object.entries(books)) {
  for (const c of CHAPTERS) if (!book.chapters[c.id]?.title) errors.push(`${lang}: chapter ${c.id}`)
  for (const id of ENDINGS) if (!book.endings[id]) errors.push(`${lang}: ending ${id}`)
  for (const id of Object.keys(book.scenes)) if (!SCENES[id]) errors.push(`${lang}: unused scene ${id}`)
  for (const [id, s] of Object.entries(SCENES)) {
    const t = book.scenes[id]
    if (!t?.title || !t.text?.length) { errors.push(`${lang}: no text for ${id}`); continue }
    if (t.text.map(shape).join() !== bg.scenes[id].text.map(shape).join())
      errors.push(`${lang}: paragraphs of ${id} do not line up with bg`)
    const want = (s.choices ?? []).map((c) => c.id).sort().join()
    if (want !== Object.keys(t.choices ?? {}).sort().join()) errors.push(`${lang}: choices of ${id}`)
    for (const c of s.choices ?? []) if (c.closed && !t.locked?.[c.id]) errors.push(`${lang}: locked reason ${id}.${c.id}`)
    if (s.test && !(t.win && t.lose)) errors.push(`${lang}: win/lose of ${id}`)
    if (s.input && !t.input) errors.push(`${lang}: input of ${id}`)
    const raw = JSON.stringify(t)
    for (const [, k] of raw.matchAll(/\[\[(\w+)\|/g)) if (!book.terms[k]) errors.push(`${lang}: term ${k}`)
  }
}

for (const [lang, book] of Object.entries(books))
  for (const k of Object.keys(book.terms)) if (!JSON.stringify(book.scenes).includes(`[[${k}|`)) errors.push(`${lang}: term ${k} is never used`)

for (const c of CHAPTERS)
  if (CHAPTER_NAMES[c.id]?.[0] !== bg.chapters[c.id].title || CHAPTER_NAMES[c.id]?.[1] !== en.chapters[c.id].title) errors.push(`src/hub.js: the name of chapter ${c.id} differs from the book`)
for (const [lang, book] of Object.entries(books))
  for (const { id, states } of SECRETS) for (const { s } of states) if (!book.secrets[id]?.[s]) errors.push(`${lang}: secret ${id}.${s}`)

const keys = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (Array.isArray(v) ? `${p}${k}[${v.length}]` : typeof v === 'object' ? keys(v, `${p}${k}.`) : p + k))
const ui = { bg: keys(uiBg), en: keys(uiEn), es: keys(uiEs) }
for (const a of Object.keys(ui)) for (const b of Object.keys(ui)) for (const k of ui[a]) if (!ui[b].includes(k)) errors.push(`interface: ${k} is in ${a} but not in ${b}`)

const RUNS = 30000
const seen = new Map()
const known = new Set()
const ends = {}
let steps = 0
for (let i = 0; i < RUNS; i++) {
  const world = { hasTrack: Math.random() < 0.5 }
  let s = E.newSave(Math.random() < 0.3)
  for (let n = 0; ; n++) {
    seen.set(s.scene, (seen.get(s.scene) ?? 0) + 1)
    for (const x of E.secretsOf(s)) known.add(`${x.id}.${x.s}`)
    const scene = SCENES[s.scene]
    if (scene.ending) { ends[scene.ending] = (ends[scene.ending] ?? 0) + 1; steps += n; break }
    if (scene.test) s = E.goOn(E.finishTest(s, Math.random() < 0.6), world)
    else if (scene.next) s = E.goOn(s, world)
    else {
      const open = E.choicesOf(s, world).filter((c) => c.open)
      if (!open.length) { errors.push(`dead end in ${s.scene}`); break }
      s = E.choose(s, open[Math.floor(Math.random() * open.length)].id, world)
    }
    if (n > 200) { errors.push(`loop through ${s.scene}`); break }
  }
}
for (const id of Object.keys(SCENES)) if (!seen.has(id)) errors.push(`never reached: ${id}`)
for (const { id, states } of SECRETS) for (const { s } of states) if (!known.has(`${id}.${s}`)) errors.push(`secret never seen: ${id}.${s}`)
for (const id of ENDINGS) if (!ends[id]) errors.push(`ending never reached: ${id}`)

console.log(`${Object.keys(SCENES).length} scenes, ${ENDINGS.length} endings, 3 languages`)
console.log(`${RUNS} readings, ${(steps / RUNS).toFixed(1)} steps on average`)
console.log(Object.entries(ends).map(([k, n]) => `  ${k}: ${((n / RUNS) * 100).toFixed(1)}%`).join('\n'))
if (errors.length) {
  console.error([...new Set(errors)].map((e) => `✗ ${e}`).join('\n'))
  process.exit(1)
}
console.log('✓ no missing text, no dead ends')
