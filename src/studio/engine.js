/* The player. One AudioContext, one rig sounding at a time; starting something
   new fades the old one out. Songs are read live, so an edit is heard on the next step. */
import { loadSample } from '@/services/samples'
import { createRig, setDesk, playStep, playNote, playDrum, sweep, singNote, drumHit } from './sounds.js'
import { STEPS, isCut, songSeconds } from './model.js'

let ctx = null
let now = null // { rig, song, mode, …}
const listeners = new Set()

export function audio() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' })
  if (ctx.state !== 'running') ctx.resume().catch(() => {})
  return ctx
}
export const audioReady = () => ctx?.state === 'running'
export const onChange = (fn) => (listeners.add(fn), () => listeners.delete(fn))
const tell = () => listeners.forEach((fn) => fn(state()))

export const state = () => (now ? { playing: true, id: now.song.id, owner: now.owner } : { playing: false, id: null, owner: null })

/* How far ahead notes are handed to the sound card. In the background a browser
   lets us run only about once a second, so there we plan further. */
const ahead = () => (document.hidden ? 1.8 : 0.14)

function tick() {
  const p = now
  if (!p) return
  while (p.next < ctx.currentTime + ahead()) {
    const { song, fx } = p
    if (p.next < ctx.currentTime - 0.3) p.next = ctx.currentTime + 0.05 // the tab was asleep
    const whole = p.mode === 'song'
    if (p.step === 0) {
      // patterns change on the bar line, so a tap is never out of time
      p.at = whole ? p.bar % song.chain.length : 0
      p.pat = whole ? song.chain[p.at] : p.pattern()
      if (p.take && !whole) p.take(p.pat)
    }
    const mask = whole ? (song.cuts[p.at] ?? 0) : 0
    let step = p.step
    if (fx.stutter) step = (fx.from ??= p.step - (p.step % 2)) + (p.step % 2)
    else fx.from = null
    setDesk(p.rig, song, p.next, fx.echo)
    playStep(p.rig, song, song.patterns[p.pat], step, p.next, (id) => isCut(mask, id) || (fx.drop && (id === 'kick' || id === 'bass')))
    if (p.click && p.step % 4 === 0) drumHit(ctx, sfxOut(), 'perc', p.next, p.step ? 0.35 : 0.7, 'club')
    p.marks.push({ t: p.next, step, clock: p.step, bar: p.at, pattern: p.pat })
    if (p.marks.length > 48) p.marks.shift()
    p.next += 15 / song.bpm
    if (++p.step === STEPS) {
      p.step = 0
      p.bar++
      if (whole && p.once && p.bar >= song.chain.length) {
        const left = (p.next - ctx.currentTime) * 1000
        clearInterval(p.timer)
        p.timer = setTimeout(() => now === p && stop(1.2), left)
        return
      }
    }
  }
}

/** @param opts { owner, mode: 'song'|'pattern', pattern: () => index, level, once, bar, tone, click } */
export function play(song, { owner = 'studio', mode = 'song', pattern = () => 0, level = 1, once = false, bar = 0, tone = 0, click = false } = {}) {
  audio()
  loadSample(song.sample)
  fadeOut(0.25)
  const rig = createRig(ctx, { level: 0 })
  rig.master.gain.setTargetAtTime(level, ctx.currentTime, owner === 'story' ? 0.6 : 0.01)
  if (tone) sweep(rig, tone)
  now = { rig, song, mode, pattern, owner, once, level, click, step: 0, bar, at: 0, pat: 0, fx: {}, take: null, next: ctx.currentTime + 0.06, marks: [], timer: 0 }
  now.timer = setInterval(tick, 25)
  tick()
  tell()
}
document.addEventListener('visibilitychange', tick)

/* ---------- playing the desk by hand ---------- */
/** 'stutter' repeats half a beat, 'echo' throws everything into the delay, 'drop' takes kick and bass out. */
export const setFx = (name, on) => now && (now.fx[name] = on)
/** Calls `fn(pattern)` on every bar line until it is set back to null. */
export const onBar = (fn) => now && (now.take = fn)
export const setClick = (on) => now && (now.click = on)
/** The step closest to this moment – where a finger meant to land. */
export function nearestStep() {
  if (!now) return null
  let best = null
  for (const m of now.marks) if (!best || Math.abs(m.t - ctx.currentTime) < Math.abs(best.t - ctx.currentTime)) best = m
  return best
}

function fadeOut(secs) {
  if (!now) return
  const { rig, timer } = now
  clearInterval(timer)
  clearTimeout(timer)
  rig.master.gain.cancelScheduledValues(ctx.currentTime)
  rig.master.gain.setTargetAtTime(0, ctx.currentTime, secs / 3)
  setTimeout(() => rig.master.disconnect(), secs * 1000 + 300)
  now = null
}
export function stop(secs = 0.15) {
  fadeOut(secs)
  tell()
}
/** Stops only if `owner` is the one playing. */
export const stopFor = (owner, secs) => now?.owner === owner && stop(secs)

/** Where the ear is right now: { step, bar, pattern } */
export function position() {
  if (!now) return null
  let at = null
  for (const m of now.marks) if (m.t <= ctx.currentTime) at = m
  return at
}
/** Turns the music down under a voice, and back up. */
export const duck = (on) => now && now.rig.master.gain.setTargetAtTime(now.level * (on ? 0.35 : 1), ctx.currentTime, 0.25)
export const setSweep = (x) => now && sweep(now.rig, x)

const bins = new Uint8Array(128)
export function levels(n) {
  if (!now) return null
  now.rig.analyser.getByteFrequencyData(bins)
  const out = []
  for (let i = 0; i < n; i++) {
    const a = Math.floor(1.5 * 60 ** (i / n))
    const b = Math.max(a + 1, Math.floor(1.5 * 60 ** ((i + 1) / n)))
    let m = 0
    for (let k = a; k < b; k++) m = Math.max(m, bins[k])
    out.push(m / 255)
  }
  return out
}

/* ---------- single sounds ---------- */
let touch = null
function touchRig(song) {
  audio()
  touch ??= createRig(ctx, { level: 0.9 })
  setDesk(touch, { ...song, tracks: Object.fromEntries(Object.entries(song.tracks).map(([k, v]) => [k, { ...v, mute: false, solo: false }])) })
  return touch
}
/** Hear a pad as it is pressed. Quiet while the song plays: the song itself will play it. */
export function preview(song, id, value, isDrum) {
  if (now?.owner === 'studio') return
  strike(song, id, value, isDrum)
}
/** A pad played by hand: always sounds, whatever else is playing. */
export function strike(song, id, value, isDrum) {
  const rig = touchRig(song)
  if (isDrum) playDrum(rig, song, id, value, ctx.currentTime + 0.01)
  else playNote(rig, { ...song, tracks: { ...song.tracks, [id]: { ...song.tracks[id], gate: Math.min(3, song.tracks[id].gate) } } }, id, value, ctx.currentTime + 0.01)
}

let sfx = null
function sfxOut() {
  audio()
  if (!sfx) {
    sfx = ctx.createGain()
    sfx.gain.value = 0.55
    sfx.connect(ctx.destination)
  }
  return sfx
}
export const sing = (midi, len = 0.45, vowel = 'ah') => singNote(audio(), sfxOut(), midi, ctx.currentTime + 0.01, len, vowel)
export const hit = (id, inSecs, g, kit) => drumHit(audio(), sfxOut(), id, ctx.currentTime + inSecs, g, kit)

/** Vinyl under a hand: filtered noise that follows the speed of the drag. */
let scr = null
export function scratch(speed) {
  audio()
  if (!scr) {
    const src = ctx.createOscillator()
    src.type = 'sawtooth'
    const f = ctx.createBiquadFilter()
    f.type = 'bandpass'
    f.Q.value = 2.2
    const g = ctx.createGain()
    g.gain.value = 0
    src.connect(f).connect(g).connect(ctx.destination)
    src.start()
    scr = { src, f, g }
  }
  const v = Math.min(1, Math.abs(speed))
  const t = ctx.currentTime
  scr.src.frequency.setTargetAtTime(60 + v * 520, t, 0.012)
  scr.f.frequency.setTargetAtTime(300 + v * 2600, t, 0.012)
  scr.g.gain.setTargetAtTime(v * 0.16, t, 0.012)
  scr.g.gain.setTargetAtTime(0, t + 0.05, 0.02)
}

/* ---------- export ---------- */
export async function renderWav(song) {
  await loadSample(song.sample)
  const rate = 44100
  const tail = 2.5
  const len = songSeconds(song) + tail
  const off = new OfflineAudioContext(2, Math.ceil(len * rate), rate)
  const rig = createRig(off)
  setDesk(rig, song, 0)
  let t = 0.02
  song.chain.forEach((p, bar) => {
    for (let s = 0; s < STEPS; s++) {
      playStep(rig, song, song.patterns[p], s, t, (id) => isCut(song.cuts?.[bar] ?? 0, id))
      t += 15 / song.bpm
    }
  })
  return wavBlob(await off.startRendering())
}
function wavBlob(buf) {
  const [l, r] = [buf.getChannelData(0), buf.getChannelData(1)]
  const out = new DataView(new ArrayBuffer(44 + l.length * 4))
  const str = (o, s) => [...s].forEach((c, i) => out.setUint8(o + i, c.charCodeAt(0)))
  str(0, 'RIFF'); out.setUint32(4, 36 + l.length * 4, true); str(8, 'WAVEfmt ')
  out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 2, true)
  out.setUint32(24, buf.sampleRate, true); out.setUint32(28, buf.sampleRate * 4, true)
  out.setUint16(32, 4, true); out.setUint16(34, 16, true); str(36, 'data')
  out.setUint32(40, l.length * 4, true)
  for (let i = 0, o = 44; i < l.length; i++, o += 4) {
    out.setInt16(o, Math.max(-1, Math.min(1, l[i])) * 32767, true)
    out.setInt16(o + 2, Math.max(-1, Math.min(1, r[i])) * 32767, true)
  }
  return new Blob([out], { type: 'audio/wav' })
}
