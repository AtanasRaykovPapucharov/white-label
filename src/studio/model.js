/* What a track is made of. Plain data only – it is saved, shared and exported as JSON. */

export const STEPS = 16
export const PATTERNS = ['A', 'B', 'C', 'D']
export const GENRE_IDS = ['house', 'acid', 'jungle', 'triphop', 'ambient', 'garage']
export const MAX_BARS = 32
export const ROWS = 10 // how many scale notes a melodic track shows

export const TRACKS = [
  { id: 'kick', type: 'drum', color: '#ff9b21' },
  { id: 'snare', type: 'drum', color: '#ffc23d' },
  { id: 'clap', type: 'drum', color: '#ffdf6b' },
  { id: 'hat', type: 'drum', color: '#ff7a59' },
  { id: 'ohat', type: 'drum', color: '#ff9a86' },
  { id: 'perc', type: 'drum', color: '#ff6f91' },
  { id: 'fx', type: 'drum', color: '#ffe05e', sounds: ['crash', 'riser', 'siren', 'zap'] },
  { id: 'bass', type: 'note', color: '#8f6bff', sounds: ['acid', 'sub', 'reese', 'wub'] },
  { id: 'stab', type: 'note', color: '#ff6fc0', chord: true, sounds: ['rave', 'organ', 'piano', 'pluck'] },
  { id: 'lead', type: 'note', color: '#4fd2c2', sounds: ['bleep', 'saw', 'bell', 'whistle'] },
  { id: 'vox', type: 'note', color: '#9cc4ff', sounds: ['ah', 'oo', 'eh'] },
  { id: 'pad', type: 'note', color: '#c3b4ff', chord: true, sounds: ['strings', 'glass', 'choir', 'warm'] },
  { id: 'smp', type: 'note', color: '#ffffff', sounds: ['pitch', 'slice', 'rev'] }, // the reader's own recording
]
export const TRACK = Object.fromEntries(TRACKS.map((t) => [t.id, t]))
export const DRUMS = TRACKS.filter((t) => t.type === 'drum')
export const NOTES = TRACKS.filter((t) => t.type === 'note')
export const KITS = ['club', 'break', 'dust', 'deep']

/* What a listener calls "the drums", "the bass"… The Jam screen and the
   arrangement switch these on and off. The order is the bit order in `cuts`. */
export const PARTS = [
  { id: 'beat', tracks: ['kick', 'snare', 'clap', 'hat', 'ohat', 'perc', 'fx'], color: '#ff9b21' },
  ...['bass', 'stab', 'lead', 'vox', 'pad', 'smp'].map((id) => ({ id, tracks: [id], color: TRACK[id].color })),
]
/** The parts to put on screen: a recording has a place there once there is one. */
export const partsOf = (song) => PARTS.filter((p) => p.id !== 'smp' || song.sample)
/** Is this track silenced by a bar's mask? */
export const isCut = (mask, trackId) => PARTS.some((p, i) => mask & (1 << i) && p.tracks.includes(trackId))

export const REST = -1
export const HOLD = -2 // the note before it keeps sounding

// what one drum step can hold
export const HIT = { none: 0, hit: 1, accent: 2, ghost: 3, roll: 4 }
export const HIT_GAIN = [0, 0.78, 1, 0.3, 0.7]

export const SCALES = {
  minor: [0, 2, 3, 5, 7, 8, 10],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  phrygian: [0, 1, 3, 5, 7, 8, 10],
  major: [0, 2, 4, 5, 7, 9, 11],
  penta: [0, 3, 5, 7, 10],
}
export const KEYS = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B']

const BASE_OCT = { bass: 36, stab: 60, lead: 72, vox: 60, pad: 48, smp: 60 }

export function midiOf(song, trackId, degree) {
  const scale = SCALES[song.scale] ?? SCALES.minor
  const oct = Math.floor(degree / scale.length)
  const step = ((degree % scale.length) + scale.length) % scale.length
  const key = trackId === 'lead' && song.key > 6 ? song.key - 12 : song.key // never shrill, whatever the key
  return BASE_OCT[trackId] + key + 12 * (oct + (song.tracks[trackId].oct ?? 0)) + scale[step]
}
/** The notes a step sounds: one, or a chord built in thirds from the scale. */
export function chordOf(song, trackId, degree) {
  if (!TRACK[trackId].chord) return [midiOf(song, trackId, degree)]
  const thirds = song.scale === 'penta' ? [0, 1, 3] : trackId === 'pad' ? [0, 2, 4, 6] : [0, 2, 4]
  return thirds.map((n) => midiOf(song, trackId, degree + n))
}
/** What the row of a note is called: a pitch, or the number of a slice. */
export const rowName = (song, trackId, n) => (trackId === 'smp' && song.tracks.smp.sound === 'slice' ? String(n + 1) : noteName(midiOf(song, trackId, n)))
export const noteName = (midi) => KEYS[midi % 12] + (Math.floor(midi / 12) - 1)
export const hz = (midi) => 440 * 2 ** ((midi - 69) / 12)

export const uid = () => Math.random().toString(36).slice(2, 10)

export const emptyPattern = () =>
  Object.fromEntries(TRACKS.map((t) => [t.id, Array(STEPS).fill(t.type === 'drum' ? 0 : -1)]))

const DEFAULT_MIX = {
  kick: { vol: 0.9 }, snare: { vol: 0.7 }, clap: { vol: 0.6, space: 0.15 }, hat: { vol: 0.45 },
  ohat: { vol: 0.42 }, perc: { vol: 0.5, echo: 0.1 }, fx: { vol: 0.42, echo: 0.3, space: 0.4 },
  bass: { vol: 0.7, cut: 0.42, res: 0.55, gate: 0.7 },
  stab: { vol: 0.5, cut: 0.7, gate: 0.8, echo: 0.3, space: 0.2 },
  lead: { vol: 0.42, cut: 0.75, gate: 0.8, echo: 0.4, space: 0.25 },
  vox: { vol: 0.6, cut: 0.85, gate: 3, echo: 0.3, space: 0.5 },
  pad: { vol: 0.4, cut: 0.5, gate: 14, echo: 0.05, space: 0.55 },
  smp: { vol: 0.75, cut: 1, gate: 4, echo: 0.2, space: 0.2 },
}

export function newSong(over = {}) {
  const tracks = {}
  for (const t of TRACKS)
    tracks[t.id] = {
      vol: 0.7, cut: 1, res: 0.15, gate: 1, echo: 0, space: 0.04, oct: 0,
      mute: false, solo: false,
      ...(t.sounds ? { sound: t.sounds[0] } : {}),
      ...DEFAULT_MIX[t.id],
      ...over.tracks?.[t.id],
    }
  return {
    v: 1, id: uid(), title: '', bpm: 124, swing: 0, key: 8, scale: 'minor', kit: 'club', pump: 0.35, genre: 'house',
    sample: null, // the id of a recording kept in this browser (services/samples.js)
    cover: null, // { art, tint } – see studio/cover.js
    ...over,
    tracks,
    patterns: PATTERNS.map((_, i) => ({ ...emptyPattern(), ...over.patterns?.[i] })),
    chain: over.chain ? [...over.chain] : [0, 0, 0, 0],
    cuts: (over.chain ?? [0, 0, 0, 0]).map((_, i) => over.cuts?.[i] ?? 0), // per bar: which parts are out
  }
}

export const copySong = (song) => JSON.parse(JSON.stringify(song))

const num = (v, lo, hi, d) => (Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d)

/** Anything read from a file or a link goes through here: unknown fields are
    dropped, numbers are clamped, and a broken track becomes null, not a crash. */
export function cleanSong(raw) {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.patterns) || typeof raw.tracks !== 'object') return null
  const base = newSong()
  const tracks = {}
  for (const t of TRACKS) {
    const d = base.tracks[t.id]
    const r = raw.tracks?.[t.id] ?? {}
    tracks[t.id] = {
      vol: num(r.vol, 0, 1, d.vol), cut: num(r.cut, 0, 1, d.cut), res: num(r.res, 0, 1, d.res),
      gate: num(r.gate, 0.1, 16, d.gate), echo: num(r.echo, 0, 1, d.echo), space: num(r.space, 0, 1, d.space),
      oct: Math.round(num(r.oct, -2, 2, 0)), mute: !!r.mute, solo: !!r.solo,
      ...(t.sounds ? { sound: t.sounds.includes(r.sound) ? r.sound : t.sounds[0] } : {}),
    }
  }
  const patterns = PATTERNS.map((_, i) => {
    const p = raw.patterns[i] ?? {}
    return Object.fromEntries(
      TRACKS.map((t) => [
        t.id,
        Array.from({ length: STEPS }, (_, s) =>
          t.type === 'drum'
            ? Math.round(num(p[t.id]?.[s], 0, 4, 0))
            : Math.round(num(p[t.id]?.[s], HOLD, ROWS - 1, REST)),
        ),
      ]),
    )
  })
  const chain = (Array.isArray(raw.chain) ? raw.chain : [0]).slice(0, MAX_BARS)
    .map((n) => Math.round(num(n, 0, PATTERNS.length - 1, 0)))
  return {
    v: 1, id: uid(), title: String(raw.title ?? '').slice(0, 40),
    bpm: Math.round(num(raw.bpm, 60, 190, 124)), swing: num(raw.swing, 0, 0.6, 0),
    key: Math.round(num(raw.key, 0, 11, 0)), scale: SCALES[raw.scale] ? raw.scale : 'minor',
    kit: KITS.includes(raw.kit) ? raw.kit : 'club', pump: num(raw.pump, 0, 1, 0.35),
    genre: GENRE_IDS.includes(raw.genre) ? raw.genre : 'house',
    sample: typeof raw.sample === 'string' && /^[a-z0-9]{4,20}$/.test(raw.sample) ? raw.sample : null,
    cover: raw.cover && /^[a-z_]{2,20}$/.test(raw.cover.art) ? { art: raw.cover.art, tint: Math.round(num(raw.cover.tint, 0, 5, 0)) } : null,
    tracks, patterns, chain: chain.length ? chain : [0],
    cuts: (chain.length ? chain : [0]).map((_, i) => Math.round(num(raw.cuts?.[i], 0, 2 ** PARTS.length - 1, 0))),
  }
}

export const isEmptyPattern = (p) =>
  TRACKS.every((t) => p[t.id].every((v) => (t.type === 'drum' ? v === 0 : v < 0)))
export const isEmptySong = (s) => s.patterns.every(isEmptyPattern)
export const songSeconds = (s) => (s.chain.length * STEPS * 15) / s.bpm

/** For each step: which note sounds there, counting held ones. −1 = silence. */
export function owners(row) {
  let n = REST
  return row.map((v) => (n = v === HOLD ? n : v))
}
/** How many steps after `at` the note is held. */
export function heldFor(row, at) {
  let n = 0
  while (row[at + 1 + n] === HOLD) n++
  return n
}

/* ---------- a track as a short text, for sharing ---------- */
const toText = (bytes) => {
  let bin = ''
  bytes.forEach((b) => (bin += String.fromCharCode(b)))
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
const toBytes = (text) => Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))
const through = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer())

/** "z…" is deflated, about a tenth of the size; older browsers write plain text. */
export async function encodeSong(song) {
  const bytes = new TextEncoder().encode(JSON.stringify({ ...song, id: undefined, sample: undefined }) /* a recording stays with whoever made it */)
  return typeof CompressionStream === 'undefined' ? toText(bytes) : 'z' + toText(await through(bytes, new CompressionStream('deflate-raw')))
}
/** Takes a code or a whole link with ?t=code in it. */
export async function decodeSong(input) {
  try {
    const text = String(input).trim()
    const code = text.match(/[?&]t=([\w-]+)/)?.[1] ?? text
    if (code.length > 60000) return null
    const bytes = code[0] === 'z' ? await through(toBytes(code.slice(1)), new DecompressionStream('deflate-raw')) : toBytes(code)
    return cleanSong(JSON.parse(new TextDecoder().decode(bytes)))
  } catch {
    return null
  }
}
