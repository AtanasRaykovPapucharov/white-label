/* Musical ideas on demand. Not random notes: each genre has its own grooves,
   bass figures and chord movement, and melodies are built the way a person
   hums one – a short motif, repeated, with a different ending. */
import { DRUMS, HOLD, PARTS, REST, SCALES, STEPS, newSong } from './model.js'

const HITS = { '.': 0, x: 1, X: 2, o: 3, r: 4 }
const row = (s) => [...s.replace(/\s/g, '')].map((c) => HITS[c])
let dice = Math.random
/** Runs `fn` with dice that always fall the same way for the same words – so that
    everybody gets the same track on the same day. */
export function withSeed(words, fn) {
  let h = 2166136261
  for (const c of words) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  dice = () => {
    h = (h + 0x6d2b79f5) | 0
    let t = Math.imul(h ^ (h >>> 15), 1 | h)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  try {
    return fn(pick)
  } finally {
    dice = Math.random
  }
}
const pick = (a) => a[Math.floor(dice() * a.length)]
const chance = (p) => dice() < p
const between = (a, b) => a + dice() * (b - a)
const silence = () => Array(STEPS).fill(REST)

/* Bass figures and chord rhythms: numbers are scale steps above the chord's
   root, "-" holds, "." rests. */
const G = {
  house: {
    bpm: [119, 126], swing: [0.06, 0.2], kits: ['club', 'club', 'deep'], scales: ['dorian', 'minor'], pump: 0.5,
    roots: [[0, 3, 5, 0], [0, 5, 3, 0], [0, 0, 4, 3], [0, 2, 4, 3]],
    sounds: { bass: ['sub', 'sub', 'reese'], stab: ['organ', 'piano', 'pluck'], lead: ['bell', 'saw', 'whistle'], vox: ['ah', 'oo'], pad: ['strings', 'warm'] },
    kick: ['X...x...X...x...', 'X...x...X...x..o', 'X...x...X.o.x...'],
    back: [['clap', '....x.......x...'], ['clap', '....x..o....x...'], ['snare', '....x.......x..o']],
    hat: ['..o...o...o...o.', 'x..o..x.x..o..xo', 'xoxoxoxoxoxoxoxo', 'x.ox.ox.x.ox.oxo'], ohat: ['..x...x...x...x.'], perc: [3, 5, 5, 7],
    bass: ['0 . . 0 . . 0 . . 0 . . 2 . 4 .', '. . 0 . . . 0 . . . 0 . . 0 . 7', '0 - . 0 . . 7 . 0 - . 4 . . 2 .', '. . 0 0 . . 7 . . . 0 0 . 4 . 2'],
    stab: ['x . . x . . x . . . x . . x . .', '. . x . . . x . . . x . . . x .', 'x . . . . . x . . x . . . . . .', '. . . x . . . x . . . x . . x .'],
  },
  acid: {
    bpm: [128, 138], swing: [0, 0.06], kits: ['club'], scales: ['phrygian', 'minor'], pump: 0.4,
    roots: [[0, 0, 1, 0], [0, 0, 3, 0], [0, 0, 5, 0]],
    sounds: { bass: ['acid', 'acid', 'acid', 'wub'], stab: ['rave', 'pluck'], lead: ['bleep', 'saw'], vox: ['eh', 'ah'], pad: ['glass', 'warm'] },
    kick: ['X...X...X...X...', 'X...X...X...X.o.'],
    back: [['clap', '....x.......x...'], ['snare', '....x.......x.or'], ['clap', '............x...']],
    hat: ['xoxoxoxoxoxoxoxo', '..x...x...x...x.', 'x.xxx.xxx.xxx.xx'], ohat: ['..x...x...x...x.', '......x.......x.'], perc: [3, 5, 7],
    bass: ['0 . 0 7 . 0 . 1 0 . 7 . 3 . 0 9', '0 0 . 7 0 . 0 . 0 0 7 . 0 5 . 3', '0 . 0 . 7 - 0 . 0 . 3 . 7 . 1 0', '0 0 7 0 . 0 9 7 0 . 0 5 . 3 1 .'],
    stab: ['x . . . . . x . . . . . . . . .', '. . . . . . x . . . . . . x . .', 'x . . x . . . . . . . . . . . .'],
  },
  jungle: {
    bpm: [160, 170], swing: [0, 0.1], kits: ['break'], scales: ['minor', 'dorian'], pump: 0.2,
    roots: [[0, 5, 3, 5], [0, 3, 5, 4], [0, 5, 4, 0]],
    sounds: { bass: ['reese', 'sub', 'wub'], stab: ['rave', 'pluck', 'piano'], lead: ['bleep', 'whistle', 'bell'], vox: ['oo', 'ah'], pad: ['strings', 'warm', 'glass'] },
    kick: ['X.x.......xx....', 'X.x.......x..x..', 'X.....x...x.....', 'X..x......x...x.'],
    back: [['snare', '....X..o.o..X..o'], ['snare', '....X..o.o..x.Xr'], ['snare', '....X..o.X.o..X.'], ['snare', '....X.oo.o..X.or']],
    hat: ['x.x.x.x.x.x.x.x.', 'x.xox.x.x.xox.x.'], ohat: ['......x.........', '..............x.', '................'], perc: [3, 5],
    bass: ['0 - - - - - . . . . 0 - - . . .', '0 - - - . . 7 - 0 - - - . . 4 .', '0 - - . 0 - - . 2 - - - 4 - - .', '. . 0 - - - - - . . 0 . 7 - 4 .'],
    stab: ['x . . . . . . . . . . x . . . .', '. . . x . . x . . . . . . . . .', 'x . . x . . . . . . . . . . . .'],
  },
  triphop: {
    bpm: [80, 94], swing: [0.22, 0.42], kits: ['dust', 'dust', 'deep'], scales: ['minor', 'dorian'], pump: 0.15,
    roots: [[0, 3, 5, 0], [0, 5, 4, 0], [0, 0, 5, 3]],
    sounds: { bass: ['sub', 'sub', 'wub'], stab: ['piano', 'pluck'], lead: ['bell', 'whistle'], vox: ['oo', 'ah'], pad: ['strings', 'warm'] },
    kick: ['X......x..x.....', 'X.....x...x..x..', 'X..x......x.....', 'X.........xx....'],
    back: [['snare', '....X.......X..o'], ['snare', '....X..o....X...'], ['snare', '....X.......X.o.']],
    hat: ['x.x.x.xox.x.x.x.', 'x.x.xox.x.x.x.xo', 'x...x...x...x...'], ohat: ['................', '..............x.'], perc: [2, 3, 4],
    bass: ['0 - - . . . . 0 - . 2 - . . . .', '0 - - - . . 0 . . . 4 - 3 - . .', '0 - . . 0 - . . 7 - . 4 - . . .', '. . 0 - - . . . 0 . 2 - 4 - . .'],
    stab: ['x . . . . . x . . . . . . . . .', 'x - - . . . . . . . x - - . . .', '. . x . . . . . . . x . . . . .'],
  },
  ambient: {
    bpm: [70, 88], swing: [0, 0.15], kits: ['dust', 'deep'], scales: ['major', 'dorian', 'minor'], pump: 0,
    roots: [[0, 3, 5, 4], [0, 5, 3, 4], [0, 4, 5, 3]],
    sounds: { bass: ['sub'], stab: ['pluck', 'piano'], lead: ['bell', 'whistle'], vox: ['oo'], pad: ['glass', 'warm', 'choir'] },
    kick: ['X...............', 'X.........o.....', '................'],
    back: [['perc', '....o.......o...'], ['snare', '............o...'], ['clap', '................']],
    hat: ['................', '..o...o...o...o.', 'o...o...o...o...'], ohat: ['................'], perc: [2, 3],
    bass: ['0 - - - - - - - - - - - - - . .', '0 - - - - - - . 4 - - - - - . .'],
    stab: ['x . . . . . . . . . x . . . . .', '. . . . x . . . . . . . x . . .', 'x . . . . . x . . . . . x . . .'],
  },
  garage: {
    bpm: [128, 134], swing: [0.35, 0.55], kits: ['club', 'club', 'deep'], scales: ['minor', 'dorian'], pump: 0.3,
    roots: [[0, 5, 3, 0], [0, 3, 4, 0], [0, 5, 4, 3]],
    sounds: { bass: ['reese', 'sub', 'wub'], stab: ['organ', 'pluck', 'piano'], lead: ['bell', 'bleep', 'whistle'], vox: ['eh', 'ah'], pad: ['strings', 'warm'] },
    kick: ['X.........x.....', 'X.........x..o..', 'X.....x...x.....', 'X.........xo....'],
    back: [['snare', '....X.......X...'], ['clap', '....X.......X..o'], ['snare', '....X..o....X..o']],
    hat: ['..x.x.xo..x.x.xo', 'x.xox.x.x.xox.xo', '..xo..x...xo..x.'], ohat: ['..............x.', '..x.......x.....'], perc: [3, 5, 7],
    bass: ['0 . . 0 . . . 4 . . 0 . . . 2 .', '0 - . . . 0 . 7 . . 0 . . 4 . 2', '. . 0 . . 0 - . . . 7 . 0 . . .'],
    stab: ['. . x . . . x . . . x . . x . .', 'x . . x . . . x . . x . . . . .', '. . x . . x . . . . x . . . x .'],
  },
}

/** Keeps a note inside the ten rows by moving it an octave. */
function fit(n, song) {
  const oct = SCALES[song.scale].length
  while (n > 9) n -= oct
  while (n < 0) n += oct
  return n
}
const figure = (s, root, song) => s.split(' ').map((c) => (c === '-' ? HOLD : c === '.' ? REST : fit(root + Number(c), song)))

/** k hits spread as evenly as sixteen steps allow, turned to start anywhere. */
function spread(k) {
  const off = pick([0, 2, 3, 6])
  return Array.from({ length: STEPS }, (_, i) => (((i + off) * k) % STEPS < k ? pick([1, 1, 3]) : 0))
}

/** A hummed phrase: a motif in the first half, the same motif with a new ending after it. */
function phrase(root, song, { busy, low = 2, high = 9 }) {
  const out = silence()
  const spots = busy ? pick([[0, 3, 6], [0, 2, 3, 6], [2, 4, 7], [0, 3, 4, 6]]) : pick([[0, 4], [0, 6], [2, 6], [0]])
  const home = [root, root + 2, root + 4].map((n) => fit(n, song)).filter((n) => n >= low)
  let n = pick(home.length ? home : [4])
  const line = spots.map((_, i) => {
    if (i) n = Math.max(low, Math.min(high, n + pick([-2, -1, -1, 1, 1, 2, 3, -3])))
    return n
  })
  const end = pick(home.length ? home : [4])
  for (const half of [0, 8]) {
    spots.forEach((s, i) => {
      const last = i === spots.length - 1
      const at = s + half
      out[at] = half && last ? end : line[i]
      const until = last ? half + 8 : spots[i + 1] + half
      const long = busy ? (last ? 1 : 0) : until - at - 1
      for (let k = 1; k <= long && at + k < until; k++) out[at + k] = HOLD
    })
    if (!half && busy && chance(0.25)) return out // sometimes the answer is silence
  }
  return out
}

/** The chord a pattern stands on, read from what is already there – so a new idea
    fits edits made by hand too. */
function rootOf(song, pattern) {
  const p = song.patterns[pattern]
  for (const id of ['pad', 'stab', 'bass']) {
    const n = p[id].find((v) => v >= 0)
    if (n !== undefined) return n % SCALES[song.scale].length
  }
  return (G[song.genre] ?? G.house).roots[0][pattern]
}

/** New rows for one part of one pattern: { trackId: row }. Pattern D is the quiet one. */
export function makePart(song, part, pattern, root = rootOf(song, pattern)) {
  const g = G[song.genre] ?? G.house
  const quiet = pattern === 3
  if (part === 'beat') {
    const out = Object.fromEntries(DRUMS.map((t) => [t.id, Array(STEPS).fill(0)]))
    if (quiet) {
      out.hat = row(pick(['x...x...x...x...', '..x...x...x...x.', '....x.......x...']))
      if (chance(0.5)) out.perc = spread(3)
      out.fx[0] = 0
      return out
    }
    out.kick = row(pick(g.kick))
    const [id, back] = pick(g.back)
    out[id] = row(back)
    out.hat = row(pick(g.hat))
    out.ohat = row(pick(g.ohat))
    if (id !== 'perc' && (pattern === 2 || chance(0.45))) out.perc = spread(pick(g.perc))
    if (pattern === 2) out.fx[0] = 1
    return out
  }
  if (part === 'bass') return { bass: quiet ? figure('0 - - - - - - - - - - - - - . .', root, song) : figure(pick(g.bass), root, song) }
  if (part === 'stab') return { stab: pick(g.stab).split(' ').map((c) => (c === 'x' ? root : c === '-' ? HOLD : REST)) }
  if (part === 'lead') return { lead: phrase(root, song, { busy: !['ambient', 'triphop'].includes(song.genre) && !quiet, low: 2 }) }
  if (part === 'vox') return { vox: phrase(root, song, { busy: false, low: 2, high: 8 }) }
  if (part === 'smp') {
    if (song.tracks.smp.sound !== 'slice') return { smp: phrase(root, song, { busy: false, low: 0, high: 7 }) }
    // cut up like a break: the slices in order, then something jumps the queue
    const out = silence()
    const spots = pick([[0, 2, 4, 6, 8, 10, 12, 14], [0, 3, 6, 8, 11, 14], [0, 2, 3, 6, 8, 10, 11, 14], [0, 4, 6, 10, 12, 13, 14]])
    spots.forEach((at, i) => (out[at] = chance(0.3) ? Math.floor(dice() * 10) : i % 10))
    return { smp: out }
  }
  const pad = silence()
  pad[0] = root
  for (let i = 1; i < STEPS; i++) pad[i] = HOLD
  return { pad }
}

/** One new row for the track under the finger, in the same style. */
export function makeRow(song, trackId, pattern) {
  const part = PARTS.find((p) => p.tracks.includes(trackId)).id
  if (trackId === 'fx') return Array.from({ length: STEPS }, (_, i) => (i === pick([0, 8, 12]) ? 1 : 0))
  for (let i = 0; i < 12; i++) {
    const out = makePart(song, part, trackId === 'pad' ? pattern : pattern === 3 ? 0 : pattern)[trackId]
    if (part !== 'beat' || out.some(Boolean)) return out
  }
  return trackId === 'snare' || trackId === 'clap' ? row('....X.......X...') : spread(5)
}

/* The shape of a whole track, for three lengths of journey. Letters are the
   patterns; what is in brackets stays out in that bar. */
const SHAPES = {
  short: 'D(beat,bass,lead) A(lead,vox,stab) A(vox) B D(bass) C C B(lead,vox,stab)',
  medium: 'D(beat,bass,lead) D(bass) A(stab,lead,vox) A(lead,vox) A(vox) B(vox) A B D(beat) D C B C B A(lead,vox) D(beat,bass)',
  long: 'D(beat,bass,lead,vox) D(beat,lead) A(bass,stab,lead,vox) A(stab,lead,vox) A(lead,vox) B(lead,vox) A(vox) B(vox) A B A B D(beat,bass) D(beat) D D(vox) C(vox) B C B C B C B D(beat) D(lead) A(vox) B(vox) A(lead,vox) B(stab,lead,vox) A(bass,stab,lead,vox) D(beat,bass,lead)',
}
export const LENGTHS = Object.keys(SHAPES)
function shape(name) {
  const chain = []
  const cuts = []
  for (const bar of SHAPES[name].split(' ')) {
    chain.push('ABCD'.indexOf(bar[0]))
    cuts.push((bar.match(/\((.*)\)/)?.[1].split(',') ?? []).reduce((m, id) => m | (1 << PARTS.findIndex((p) => p.id === id)), 0))
  }
  return { chain, cuts }
}
/** The same shapes, laid over the track that is on the desk. */
export const shapeOf = shape

/** One track a day, the same for everyone who opens the book on that date. */
export const makeDaily = (day, title) => withSeed(`white-label ${day}`, (choose) => makeSong(choose(Object.keys(G)), 'medium', title))

/** A finished track in one tap: four related patterns and an arrangement. */
export function makeSong(genre, length = 'short', title = '') {
  const g = G[genre] ?? G.house
  const gate = { bass: 0.8, stab: genre === 'triphop' || genre === 'ambient' ? 3 : 0.8, lead: 0.9, vox: 2, pad: 15 }
  const vol = { bass: { triphop: 0.6, ambient: 0.44 }[genre] ?? 0.68, stab: 0.42, lead: 0.3, vox: 0.48, pad: 0.34 }
  const tracks = Object.fromEntries(['bass', 'stab', 'lead', 'vox', 'pad'].map((id) => [id, { sound: pick(g.sounds[id]), gate: gate[id], vol: vol[id] }]))
  if (tracks.bass.sound === 'acid') Object.assign(tracks.bass, { cut: between(0.28, 0.4), res: between(0.65, 0.88), echo: 0.15 })
  const song = newSong({
    title, genre, bpm: Math.round(between(...g.bpm)), swing: Math.round(between(...g.swing) * 100) / 100,
    key: Math.floor(dice() * 12), scale: pick(g.scales), kit: pick(g.kits), pump: g.pump, tracks, ...shape(length),
  })
  const roots = pick(g.roots)
  song.patterns.forEach((p, i) => PARTS.forEach((part) => part.id !== 'smp' && Object.assign(p, makePart(song, part.id, i, roots[i]))))
  // the answer keeps the question's groove: B borrows A's drums and bass figure half the time
  if (chance(0.6)) for (const t of ['kick', 'hat', 'ohat', 'snare', 'clap']) song.patterns[1][t] = [...song.patterns[0][t]]
  return song
}
