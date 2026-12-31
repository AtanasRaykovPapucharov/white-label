/* Recordings made in the studio. They live in IndexedDB on this device only: they
   are not in localStorage, so they are not sent to the hub's cloud, and they are not
   part of a shared link. A track holds just the id. */
import { recordings } from '@/studio/sounds'
import { uid } from '@/studio/model'

export const RATE = 24000
export const MAX_SECONDS = 4

let opening = null
function db() {
  opening ??= new Promise((ok, no) => {
    const r = indexedDB.open('white-label', 1)
    r.onupgradeneeded = () => r.result.createObjectStore('samples')
    r.onsuccess = () => ok(r.result)
    r.onerror = () => no(r.error)
  }).catch((e) => {
    opening = null
    throw e
  })
  return opening
}
const ask = async (mode, fn) => {
  const store = (await db()).transaction('samples', mode).objectStore('samples')
  return new Promise((ok, no) => {
    const r = fn(store)
    r.onsuccess = () => ok(r.result)
    r.onerror = () => no(r.error)
  })
}

function ready(id, pcm) {
  const make = (at) => {
    const buf = new AudioBuffer({ length: pcm.length, sampleRate: RATE, numberOfChannels: 1 })
    const data = buf.getChannelData(0)
    for (let i = 0; i < pcm.length; i++) data[i] = pcm[at(i)] / 32768
    return buf
  }
  recordings.set(id, { buf: make((i) => i), back: make((i) => pcm.length - 1 - i), pcm })
}

/** Makes sure a track's recording can be played. Resolves to false if it is not on this device. */
export async function loadSample(id) {
  if (!id) return false
  if (recordings.has(id)) return true
  try {
    const pcm = await ask('readonly', (s) => s.get(id))
    if (pcm) ready(id, pcm)
    return !!pcm
  } catch {
    return false
  }
}
export async function keepSample(pcm) {
  const id = uid()
  ready(id, pcm)
  try {
    await ask('readwrite', (s) => s.put(pcm, id))
  } catch {
    /* no storage: it lasts until the page is closed */
  }
  return id
}
export async function sweepSamples(isUsed) {
  try {
    for (const id of await ask('readonly', (s) => s.getAllKeys())) if (!isUsed(id)) await ask('readwrite', (s) => s.delete(id))
  } catch {
    /* nothing to sweep */
  }
}

/* ---------- into and out of a project file ---------- */
export async function sampleText(id) {
  if (!(await loadSample(id))) return undefined
  const bytes = new Uint8Array(recordings.get(id).pcm.buffer)
  let bin = ''
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(bin)
}
export async function sampleFromText(text) {
  try {
    if (typeof text !== 'string' || text.length > (MAX_SECONDS * RATE * 2 * 4) / 3 + 64) return null
    const bytes = Uint8Array.from(atob(text), (c) => c.charCodeAt(0))
    if (bytes.length < 200) return null
    return await keepSample(new Int16Array(bytes.buffer, 0, bytes.length >> 1))
  } catch {
    return null
  }
}

/* ---------- from sound to sample ---------- */
/** Any recording or audio file → one channel at our rate, not cut yet. */
export async function decode(blob, ctx) {
  const heard = await ctx.decodeAudioData(await blob.arrayBuffer())
  const secs = Math.min(heard.duration, 600)
  const off = new OfflineAudioContext(1, Math.max(1, Math.ceil(secs * RATE)), RATE)
  const src = off.createBufferSource()
  src.buffer = heard
  src.connect(off.destination)
  src.start()
  return (await off.startRendering()).getChannelData(0)
}
/** Where the first sound begins, in samples. */
export function firstSound(data) {
  let peak = 0
  for (const v of data) peak = Math.max(peak, Math.abs(v))
  if (peak < 0.008) return -1 // nothing but room
  const i = data.findIndex((v) => Math.abs(v) > peak * 0.06)
  return Math.max(0, i - Math.floor(RATE * 0.015))
}
/** At most four seconds from `from`: silence trimmed off the end, evened out, soft edges. */
export function cut(data, from = 0) {
  let part = data.slice(from, from + MAX_SECONDS * RATE)
  let peak = 0
  for (const v of part) peak = Math.max(peak, Math.abs(v))
  if (peak < 0.008) return null
  let end = part.length
  while (end > RATE * 0.1 && Math.abs(part[end - 1]) < peak * 0.03) end--
  part = part.slice(0, Math.min(part.length, end + Math.floor(RATE * 0.04)))
  const pcm = new Int16Array(part.length)
  const edge = Math.floor(RATE * 0.004)
  for (let i = 0; i < part.length; i++) {
    const fade = Math.min(1, i / edge, (part.length - 1 - i) / edge)
    pcm[i] = Math.round((part[i] / peak) * 0.94 * fade * 32767)
  }
  return pcm
}
