/* Every sound in the book is made here, from oscillators and noise. No samples.
   The same functions run live and in an OfflineAudioContext (WAV export). */
import { HIT_GAIN, HOLD, TRACKS, TRACK, chordOf, heldFor, hz, midiOf } from './model.js'

const noiseCache = new WeakMap()
function noise(ctx) {
  let buf = noiseCache.get(ctx)
  if (!buf) {
    buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
    const data = buf.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    noiseCache.set(ctx, buf)
  }
  return buf
}

const curves = {}
function drive(ctx, amount) {
  const sh = ctx.createWaveShaper()
  if (!curves[amount]) {
    const c = new Float32Array(1024)
    for (let i = 0; i < 1024; i++) {
      const x = (i / 511.5 - 1) * amount
      c[i] = Math.tanh(x) / Math.tanh(amount)
    }
    curves[amount] = c
  }
  sh.curve = curves[amount]
  return sh
}

const gainAt = (ctx, v) => {
  const g = ctx.createGain()
  g.gain.value = v
  return g
}
const filter = (ctx, type, freq, q = 0.7) => {
  const f = ctx.createBiquadFilter()
  f.type = type
  f.frequency.value = freq
  f.Q.value = q
  return f
}
/** A percussive envelope: straight up, then an exponential fall. */
function hitEnv(ctx, t, peak, decay) {
  const g = ctx.createGain()
  g.gain.setValueAtTime(peak, t)
  g.gain.exponentialRampToValueAtTime(0.0008, t + decay)
  return g
}
/** A held envelope: attack, hold until `t + len`, release. */
function holdEnv(ctx, t, peak, len, attack, release) {
  const g = ctx.createGain()
  const a = Math.min(attack, len * 0.8)
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(peak, t + a)
  g.gain.setValueAtTime(peak, t + Math.max(a, len))
  g.gain.linearRampToValueAtTime(0, t + Math.max(a, len) + release)
  return g
}
function osc(ctx, type, f, t, stop, detune = 0) {
  const o = ctx.createOscillator()
  o.type = type
  o.frequency.setValueAtTime(f, t)
  o.detune.value = detune
  o.start(t)
  o.stop(stop)
  return o
}
/** Several harmonics in one oscillator: far cheaper on a phone than one each. */
const HARMONICS = {
  organ: [0, 1, 0.6, 0.35, 0.18],
  throat: [0, 1.25, ...Array.from({ length: 38 }, (_, i) => 0.64 / (i + 2))],
}
const waves = new WeakMap()
function waveOsc(ctx, name, f, t, stop, detune = 0) {
  if (!waves.has(ctx)) waves.set(ctx, {})
  const made = waves.get(ctx)
  made[name] ??= ctx.createPeriodicWave(new Float32Array(HARMONICS[name].length), new Float32Array(HARMONICS[name]), { disableNormalization: true })
  const o = osc(ctx, 'sine', f, t, stop, detune)
  o.setPeriodicWave(made[name])
  return o
}
function hiss(ctx, t, stop) {
  const s = ctx.createBufferSource()
  s.buffer = noise(ctx)
  s.start(t, Math.random() * 1.2)
  s.stop(stop)
  return s
}

/* ---------- drums ---------- */
const KICK = {
  club: { from: 170, to: 47, sweep: 0.075, decay: 0.42, click: 0.35, amt: 2 },
  break: { from: 200, to: 62, sweep: 0.045, decay: 0.2, click: 0.5, amt: 3 },
  dust: { from: 120, to: 50, sweep: 0.06, decay: 0.3, click: 0.12, amt: 4 },
  deep: { from: 140, to: 43, sweep: 0.05, decay: 0.85, click: 0.2, amt: 2.4 },
}
const SNARE = {
  club: { tone: 185, toneDecay: 0.11, noise: 0.19, hp: 1100, lp: 11000, mix: 0.95 },
  break: { tone: 235, toneDecay: 0.08, noise: 0.13, hp: 1700, lp: 14000, mix: 1.15 },
  deep: { tone: 190, toneDecay: 0.09, noise: 0.15, hp: 1400, lp: 9000, mix: 0.8 },
  dust: { tone: 165, toneDecay: 0.12, noise: 0.17, hp: 500, lp: 5200, mix: 1.1 },
}
const drum = {
  kick(ctx, out, t, g, kit) {
    const k = KICK[kit]
    const o = osc(ctx, 'sine', k.from, t, t + k.decay + 0.05)
    o.frequency.exponentialRampToValueAtTime(k.to, t + k.sweep)
    o.connect(drive(ctx, k.amt)).connect(hitEnv(ctx, t, g, k.decay)).connect(out)
    hiss(ctx, t, t + 0.02).connect(filter(ctx, 'lowpass', 3500)).connect(hitEnv(ctx, t, g * k.click, 0.012)).connect(out)
  },
  snare(ctx, out, t, g, kit) {
    const s = SNARE[kit]
    const o = osc(ctx, 'triangle', s.tone * 1.5, t, t + 0.2)
    o.frequency.exponentialRampToValueAtTime(s.tone, t + 0.025)
    o.connect(hitEnv(ctx, t, g * 0.6, s.toneDecay)).connect(out)
    hiss(ctx, t, t + 0.3).connect(filter(ctx, 'highpass', s.hp)).connect(filter(ctx, 'lowpass', s.lp))
      .connect(hitEnv(ctx, t, g * s.mix, s.noise * (0.6 + g * 0.5))).connect(out)
  },
  clap(ctx, out, t, g) {
    const bp = filter(ctx, 'bandpass', 1350, 1.1)
    bp.connect(out)
    for (const [dt, dec, a] of [[0, 0.012, 0.7], [0.011, 0.012, 0.8], [0.023, 0.15, 1]])
      hiss(ctx, t + dt, t + dt + 0.2).connect(hitEnv(ctx, t + dt, g * a * 2.2, dec)).connect(bp)
  },
  hat(ctx, out, t, g, kit) {
    const hp = kit === 'dust' ? 5200 : 7600
    hiss(ctx, t, t + 0.08).connect(filter(ctx, 'highpass', hp)).connect(hitEnv(ctx, t, g * 1.25, kit === 'break' ? 0.055 : 0.04)).connect(out)
  },
  ohat(ctx, out, t, g, kit) {
    hiss(ctx, t, t + 0.4).connect(filter(ctx, 'highpass', kit === 'dust' ? 5000 : 7000)).connect(hitEnv(ctx, t, g * 1.05, 0.26)).connect(out)
  },
  perc(ctx, out, t, g, kit) {
    if (kit === 'dust') {
      hiss(ctx, t, t + 0.1).connect(filter(ctx, 'bandpass', 4200, 1.4)).connect(holdEnv(ctx, t, g * 0.7, 0.03, 0.02, 0.05)).connect(out)
      return
    }
    if (kit === 'deep') {
      const bp = filter(ctx, 'bandpass', 860, 2.2)
      for (const f of [555, 835]) osc(ctx, 'square', f, t, t + 0.35).connect(bp)
      bp.connect(hitEnv(ctx, t, g * 0.7, 0.28)).connect(out)
      return
    }
    const f = kit === 'club' ? 420 : 260
    const o = osc(ctx, 'sine', f * 1.35, t, t + 0.25)
    o.frequency.exponentialRampToValueAtTime(f, t + 0.03)
    o.connect(hitEnv(ctx, t, g * 0.8, kit === 'club' ? 0.07 : 0.2)).connect(out)
  },
  /* one-shots: `stepLen` lets the riser last exactly one bar */
  fx(ctx, out, t, g, kit, sound, stepLen = 0.12) {
    if (sound === 'crash') {
      hiss(ctx, t, t + 1.9).connect(filter(ctx, 'highpass', 4200)).connect(hitEnv(ctx, t, g * 0.8, 1.8)).connect(out)
    } else if (sound === 'riser') {
      const L = stepLen * 16
      const s = ctx.createBufferSource()
      s.buffer = noise(ctx)
      s.loop = true
      s.start(t)
      s.stop(t + L)
      const f = filter(ctx, 'bandpass', 300, 1.6)
      f.frequency.setValueAtTime(260, t)
      f.frequency.exponentialRampToValueAtTime(8500, t + L)
      const e = ctx.createGain()
      e.gain.setValueAtTime(0.001, t)
      e.gain.exponentialRampToValueAtTime(g * 0.9, t + L * 0.97)
      e.gain.linearRampToValueAtTime(0, t + L)
      s.connect(f).connect(e).connect(out)
    } else if (sound === 'siren') {
      const L = stepLen * 8
      const o = osc(ctx, 'square', 620, t, t + L + 0.1)
      for (let k = 0; k < 4; k++) {
        o.frequency.linearRampToValueAtTime(1180, t + (L * (k + 0.5)) / 4)
        o.frequency.linearRampToValueAtTime(620, t + (L * (k + 1)) / 4)
      }
      o.connect(filter(ctx, 'lowpass', 2600)).connect(holdEnv(ctx, t, g * 0.24, L, 0.02, 0.08)).connect(out)
    } else {
      const o = osc(ctx, 'sawtooth', 2600, t, t + 0.35)
      o.frequency.exponentialRampToValueAtTime(70, t + 0.22)
      o.connect(hitEnv(ctx, t, g * 0.5, 0.26)).connect(out)
    }
  },
}

/* ---------- synths: (ctx, out, t, notes, length, track, previous note) ---------- */
const cutHz = (c) => 70 * 2 ** (c * 7.6)

function filtered(ctx, out, t, track, envAmt, decay, len, peak, attack, release) {
  const f = filter(ctx, 'lowpass', 1000, 0.5 + track.res * 9)
  const base = cutHz(track.cut)
  f.frequency.setValueAtTime(Math.min(16000, base * envAmt), t)
  f.frequency.exponentialRampToValueAtTime(Math.max(60, base), t + decay)
  f.connect(holdEnv(ctx, t, peak, len, attack, release)).connect(out)
  return f
}

const synth = {
  /* bass */
  acid(ctx, out, t, [m], len, tr, prev) {
    const f0 = hz(m)
    const o = osc(ctx, 'sawtooth', prev ? hz(prev) : f0, t, t + len + 0.1)
    if (prev) o.frequency.exponentialRampToValueAtTime(f0, t + 0.06)
    const base = cutHz(tr.cut)
    const f1 = filter(ctx, 'lowpass', base, 1 + tr.res * 17)
    const f2 = filter(ctx, 'lowpass', base, 0.7)
    for (const f of [f1, f2]) {
      f.frequency.setValueAtTime(Math.min(12000, base * (2.5 + tr.res * 4)), t)
      f.frequency.exponentialRampToValueAtTime(Math.max(80, base), t + 0.16)
    }
    o.connect(f1).connect(f2).connect(drive(ctx, 3)).connect(holdEnv(ctx, t, 0.5, len, 0.004, 0.03)).connect(out)
  },
  sub(ctx, out, t, [m], len, tr) {
    const f = filtered(ctx, out, t, tr, 1.6, 0.08, len, 0.5, 0.006, 0.05)
    osc(ctx, 'sine', hz(m), t, t + len + 0.1).connect(drive(ctx, 2)).connect(f)
    osc(ctx, 'triangle', hz(m), t, t + len + 0.1).connect(gainAt(ctx, 0.35)).connect(f)
  },
  reese(ctx, out, t, [m], len, tr, prev) {
    const f = filtered(ctx, out, t, tr, 1.8, 0.25, len, 0.42, 0.008, 0.07)
    for (const det of [-14, 13]) {
      const o = osc(ctx, 'sawtooth', prev ? hz(prev) : hz(m), t, t + len + 0.1, det)
      if (prev) o.frequency.exponentialRampToValueAtTime(hz(m), t + 0.07)
      o.connect(gainAt(ctx, 0.5)).connect(f)
    }
    osc(ctx, 'sine', hz(m), t, t + len + 0.1).connect(gainAt(ctx, 0.7)).connect(f)
  },
  /** The filter opens and shuts in time: three times a beat. */
  wub(ctx, out, t, [m], len, tr, prev, bpm) {
    const base = cutHz(tr.cut)
    const f = filter(ctx, 'lowpass', base * 1.8, 2 + tr.res * 9)
    const lfo = osc(ctx, 'sine', bpm / 30, t, t + len + 0.1)
    lfo.connect(gainAt(ctx, base * 1.5)).connect(f.frequency)
    osc(ctx, 'sawtooth', hz(m), t, t + len + 0.1, -6).connect(gainAt(ctx, 0.5)).connect(f)
    osc(ctx, 'square', hz(m), t, t + len + 0.1, 6).connect(gainAt(ctx, 0.35)).connect(f)
    f.connect(drive(ctx, 2)).connect(holdEnv(ctx, t, 0.42, len, 0.006, 0.04)).connect(out)
    osc(ctx, 'sine', hz(m), t, t + len + 0.1).connect(holdEnv(ctx, t, 0.3, len, 0.006, 0.04)).connect(out)
  },
  /* stab */
  pluck(ctx, out, t, notes, len, tr) {
    const f = filter(ctx, 'lowpass', 1000, 1 + tr.res * 6)
    const top = Math.min(14000, cutHz(tr.cut) * 3)
    f.frequency.setValueAtTime(top, t)
    f.frequency.exponentialRampToValueAtTime(240, t + 0.24)
    f.connect(out)
    notes.forEach((m, i) => {
      const at = t + i * 0.012 // a thumb across the strings
      const e = hitEnv(ctx, at, 0.4, 0.34 + Math.min(0.8, len * 0.4))
      e.connect(f)
      osc(ctx, 'sawtooth', hz(m), at, at + 1.3, 3).connect(gainAt(ctx, 0.5)).connect(e)
      osc(ctx, 'triangle', hz(m), at, at + 1.3).connect(e)
    })
  },
  rave(ctx, out, t, notes, len, tr) {
    const f = filtered(ctx, out, t, tr, 2.4, 0.2, len, 0.3, 0.003, 0.09)
    for (const m of notes) {
      osc(ctx, 'sawtooth', hz(m), t, t + len + 0.15, -8).connect(gainAt(ctx, 0.5)).connect(f)
      osc(ctx, 'sawtooth', hz(m), t, t + len + 0.15, 9).connect(gainAt(ctx, 0.5)).connect(f)
      osc(ctx, 'square', hz(m - 12), t, t + len + 0.15).connect(gainAt(ctx, 0.22)).connect(f)
    }
  },
  organ(ctx, out, t, notes, len, tr) {
    const f = filtered(ctx, out, t, tr, 1.2, 0.1, len, 0.3, 0.004, 0.05)
    for (const m of notes)
      waveOsc(ctx, 'organ', hz(m), t, t + len + 0.1).connect(gainAt(ctx, 0.95)).connect(f)
    hiss(ctx, t, t + 0.02).connect(hitEnv(ctx, t, 0.12, 0.012)).connect(out)
  },
  piano(ctx, out, t, notes, len, tr) {
    const L = Math.max(len, 0.12)
    const f = filter(ctx, 'lowpass', Math.min(15000, cutHz(tr.cut) * 2.5))
    f.frequency.setTargetAtTime(cutHz(tr.cut), t, 0.25)
    f.connect(out)
    for (const m of notes) {
      const e = hitEnv(ctx, t, 0.26, Math.min(2.2, L + 0.5))
      e.connect(f)
      osc(ctx, 'triangle', hz(m), t, t + L + 0.6).connect(e)
      osc(ctx, 'sawtooth', hz(m), t, t + L + 0.6, 4).connect(gainAt(ctx, 0.22)).connect(e)
      osc(ctx, 'sine', hz(m) * 4.01, t, t + 0.12).connect(hitEnv(ctx, t, 0.08, 0.1)).connect(f)
    }
  },
  /* lead */
  bleep(ctx, out, t, [m], len, tr) {
    const f = filtered(ctx, out, t, tr, 1.4, 0.1, len, 0.42, 0.003, 0.04)
    osc(ctx, 'square', hz(m), t, t + len + 0.1).connect(gainAt(ctx, 0.35)).connect(f)
    osc(ctx, 'sine', hz(m), t, t + len + 0.1).connect(f)
  },
  saw(ctx, out, t, [m], len, tr) {
    const f = filtered(ctx, out, t, tr, 1.8, 0.3, len, 0.3, 0.008, 0.12)
    for (const det of [-17, -6, 0, 7, 16]) osc(ctx, 'sawtooth', hz(m), t, t + len + 0.2, det).connect(gainAt(ctx, 0.62)).connect(f)
  },
  bell(ctx, out, t, [m], len, tr) {
    const f = hz(m)
    const L = Math.max(0.9, len)
    const car = osc(ctx, 'sine', f, t, t + L + 0.1)
    const mod = osc(ctx, 'sine', f * 3.5, t, t + L + 0.1)
    const depth = ctx.createGain()
    depth.gain.setValueAtTime(f * (0.5 + tr.cut * 2.2), t)
    depth.gain.exponentialRampToValueAtTime(1, t + L * 0.6)
    mod.connect(depth).connect(car.frequency)
    car.connect(hitEnv(ctx, t, 0.7, L)).connect(out)
  },
  whistle(ctx, out, t, [m], len, tr, prev) {
    const f = hz(m)
    const end = t + len + 0.2
    const o = osc(ctx, 'triangle', prev ? hz(prev) : f * 0.96, t, end)
    o.frequency.exponentialRampToValueAtTime(f, t + 0.05)
    const amt = ctx.createGain()
    amt.gain.setValueAtTime(0, t)
    amt.gain.linearRampToValueAtTime(f * 0.012, t + 0.3)
    osc(ctx, 'sine', 5.6, t, end).connect(amt).connect(o.frequency)
    const e = holdEnv(ctx, t, 0.5, len, 0.03, 0.12)
    o.connect(e)
    hiss(ctx, t, Math.min(end, t + 0.7)).connect(filter(ctx, 'bandpass', Math.min(9000, f * 2), 5)).connect(gainAt(ctx, 0.12 + tr.cut * 0.12)).connect(e)
    e.connect(out)
  },
  /* pad */
  warm(ctx, out, t, notes, len, tr) {
    const f = filtered(ctx, out, t, { ...tr, res: 0 }, 0.8, 0.6, len, 0.24, 0.3, 0.6)
    for (const m of notes) for (const det of [-7, 7]) osc(ctx, 'triangle', hz(m), t, t + len + 0.7, det).connect(f)
  },
  strings(ctx, out, t, notes, len, tr) {
    const f = filtered(ctx, out, t, { ...tr, res: tr.res * 0.3 }, 0.7, 0.8, len, 0.2, 0.35, 0.7)
    for (const m of notes)
      for (const det of [-11, 10]) osc(ctx, 'sawtooth', hz(m), t, t + len + 0.8, det).connect(f)
  },
  glass(ctx, out, t, notes, len) {
    for (const m of notes) {
      const e = holdEnv(ctx, t, 0.19, len, 0.5, 1)
      e.connect(out)
      osc(ctx, 'sine', hz(m), t, t + len + 1.1, -4).connect(e)
      osc(ctx, 'sine', hz(m + 12), t, t + len + 1.1, 5).connect(gainAt(ctx, 0.4)).connect(e)
      osc(ctx, 'triangle', hz(m), t, t + len + 1.1, 6).connect(gainAt(ctx, 0.4)).connect(e)
    }
  },
  choir(ctx, out, t, notes, len) {
    voice(ctx, out, t, notes, len, 'ah', 0.55, 0.4, 0.8)
  },
}

/* A sung vowel: a buzzing source through the resonances of a throat. */
const VOWELS = {
  ah: [[800, 1, 9], [1150, 0.55, 11], [2900, 0.18, 14], [3900, 0.08, 16]],
  oo: [[330, 1, 7], [720, 0.35, 10], [2600, 0.07, 14], [3700, 0.03, 16]],
  eh: [[430, 1, 8], [1900, 0.42, 14], [2700, 0.24, 16], [3700, 0.1, 18]],
}
const EVEN = { ah: 1, oo: 3.4, eh: 1.7 } // some vowels let far less through; this levels them
function voice(ctx, out, t, notes, len, vowel, peak, attack, release, prev) {
  const end = t + len + release + 0.1
  const throat = gainAt(ctx, 1)
  for (const m of notes) {
    const f = hz(m)
    const vib = osc(ctx, 'sine', 5.2, t, end)
    const amt = ctx.createGain()
    amt.gain.setValueAtTime(0, t)
    amt.gain.linearRampToValueAtTime(f * 0.011, t + 0.45)
    vib.connect(amt)
    for (const det of [-5, 6]) {
      const o = waveOsc(ctx, 'throat', prev ? hz(prev) : f * 0.97, t, end, det)
      o.frequency.exponentialRampToValueAtTime(f, t + 0.07)
      amt.connect(o.frequency)
      o.connect(gainAt(ctx, 0.85)).connect(throat)
    }
  }
  hiss(ctx, t, Math.min(end, t + 1.9)).connect(gainAt(ctx, 0.05)).connect(throat)
  const env = holdEnv(ctx, t, peak * 1.2 * EVEN[vowel], len, attack, release)
  for (const [f, g, q] of VOWELS[vowel]) throat.connect(filter(ctx, 'bandpass', f, q)).connect(gainAt(ctx, g)).connect(env)
  env.connect(out)
}

/* ---------- the reader's recording ---------- */
/** id → { buf, back } – filled by services/samples.js before a track needs it. */
export const recordings = new Map()

/** pitch: sung up and down the scale. slice: ten equal cuts, each on its own row. rev: backwards. */
function recording(ctx, out, t, song, degree, len, asked) {
  const r = recordings.get(song.sample)
  if (!r) return
  const { sound } = song.tracks.smp
  const src = ctx.createBufferSource()
  src.buffer = sound === 'rev' ? r.back : r.buf
  const total = r.buf.duration
  let from = 0
  let lasts
  if (sound === 'slice') {
    lasts = total / 10
    from = degree * lasts
  } else {
    const rate = 2 ** ((midiOf(song, 'smp', degree) - midiOf({ ...song, tracks: { smp: { oct: 0 } } }, 'smp', 0)) / 12)
    src.playbackRate.value = rate
    lasts = total / rate
  }
  // a slice may run on into the next one when the note is held on purpose
  const L = Math.max(0.03, Math.min(asked || sound !== 'slice' ? len : lasts, sound === 'slice' ? total - from : lasts))
  const e = ctx.createGain()
  e.gain.setValueAtTime(0, t)
  e.gain.linearRampToValueAtTime(1, t + 0.004)
  e.gain.setValueAtTime(1, t + Math.max(0.005, L - 0.012))
  e.gain.linearRampToValueAtTime(0, t + L)
  src.connect(e).connect(out)
  src.start(t, from)
  src.stop(t + L + 0.02)
}

/* ---------- the desk ---------- */
const rooms = new Map() // the reverb is worked out once per sample rate, not on every Play
function impulse(ctx, seconds) {
  if (rooms.has(ctx.sampleRate)) return rooms.get(ctx.sampleRate)
  const len = Math.floor(ctx.sampleRate * seconds)
  const buf = ctx.createBuffer(2, len, ctx.sampleRate)
  for (let ch = 0; ch < 2; ch++) {
    const data = buf.getChannelData(ch)
    let lp = 0
    for (let i = 0; i < len; i++) {
      const x = i / len
      lp += (Math.random() * 2 - 1 - lp) * (0.75 - x * 0.6) // darker as it dies away
      data[i] = lp * (1 - x) ** 3
    }
  }
  rooms.set(ctx.sampleRate, buf)
  return buf
}

/** Channels → pump → filter → limiter. One per playback. */
export function createRig(ctx, { level = 1, out = ctx.destination } = {}) {
  const master = gainAt(ctx, level)
  const lp = filter(ctx, 'lowpass', 20000, 0.9)
  const hp = filter(ctx, 'highpass', 10, 0.9)
  const comp = ctx.createDynamicsCompressor()
  comp.threshold.value = -12
  comp.ratio.value = 4
  comp.attack.value = 0.004
  comp.release.value = 0.16
  const clip = drive(ctx, 1.4)
  const analyser = ctx.createAnalyser()
  analyser.fftSize = 256
  analyser.smoothingTimeConstant = 0.75
  analyser.minDecibels = -85
  analyser.maxDecibels = -12
  const bus = gainAt(ctx, 0.6)
  const air = filter(ctx, 'highshelf', 5200)
  air.gain.value = 3.5
  bus.connect(air).connect(lp).connect(hp).connect(comp).connect(clip).connect(master)
  master.connect(analyser)
  master.connect(out)

  const pump = gainAt(ctx, 1)
  pump.connect(bus)

  const echoIn = gainAt(ctx, 1)
  const delay = ctx.createDelay(2)
  const fb = gainAt(ctx, 0.42)
  const echoLp = filter(ctx, 'lowpass', 3800)
  const echoHp = filter(ctx, 'highpass', 260)
  echoIn.connect(delay).connect(echoLp).connect(echoHp).connect(pump)
  echoHp.connect(fb).connect(delay)

  const spaceIn = gainAt(ctx, 1)
  const conv = ctx.createConvolver()
  conv.buffer = impulse(ctx, 2.6)
  spaceIn.connect(conv).connect(gainAt(ctx, 0.8)).connect(pump)

  const ch = {}
  for (const t of TRACKS) {
    const input = gainAt(ctx, 1)
    const tone = filter(ctx, 'lowpass', 20000, 0.5)
    const vol = gainAt(ctx, 0)
    const echo = gainAt(ctx, 0)
    const space = gainAt(ctx, 0)
    const meter = gainAt(ctx, 1)
    input.connect(tone).connect(vol).connect(meter)
    meter.connect(t.type === 'drum' ? bus : pump)
    vol.connect(echo).connect(echoIn)
    vol.connect(space).connect(spaceIn)
    ch[t.id] = { input, tone, vol, echo, space, was: '' }
  }
  return { ctx, master, lp, hp, pump, delay, ch, analyser, clip }
}

/** Moves the desk to where the song's knobs are. Cheap when nothing changed. */
export function setDesk(rig, song, t = rig.ctx.currentTime, throwEcho = false) {
  const solo = TRACKS.some((x) => song.tracks[x.id].solo)
  for (const x of TRACKS) {
    const tr = song.tracks[x.id]
    const c = rig.ch[x.id]
    const on = solo ? tr.solo : !tr.mute
    const echo = throwEcho && x.id !== 'kick' && x.id !== 'bass' ? 0.85 : tr.echo
    const now = `${on} ${tr.vol} ${echo} ${tr.space} ${tr.cut}`
    if (now === c.was) continue
    const first = !c.was
    c.was = now
    const set = (p, v) => (first ? p.setValueAtTime(v, t) : p.setTargetAtTime(v, t, 0.02))
    set(c.vol.gain, on ? tr.vol ** 1.6 * 1.25 : 0)
    set(c.echo.gain, echo * 0.8)
    set(c.space.gain, tr.space * 0.9)
    if (x.type === 'drum') set(c.tone.frequency, Math.min(20000, 250 * 2 ** (tr.cut * 6.4)))
  }
  const d = Math.min(1.9, (60 / song.bpm) * 0.75) // a dotted eighth
  if (rig.delayWas !== d) rig.delay.delayTime.setValueAtTime(d, t)
  rig.delayWas = d
}

/** The one big knob: −1 only bass … 0 open … +1 only air. */
export function sweep(rig, x, t = rig.ctx.currentTime) {
  rig.lp.frequency.setTargetAtTime(x < 0 ? 20000 * 2 ** (x * 7) : 20000, t, 0.03)
  rig.hp.frequency.setTargetAtTime(x > 0 ? 10 * 2 ** (x * 8.6) : 10, t, 0.03)
}

const seconds = (song) => 15 / song.bpm

/** `held`: extra steps the note is held for; without them the Length knob decides. */
export function playNote(rig, song, id, degree, t, prevDegree = null, held = 0) {
  const tr = song.tracks[id]
  const len = Math.max(0.05, (held ? held + 0.95 : tr.gate * 0.96) * seconds(song))
  const out = rig.ch[id].input
  if (id === 'smp') return recording(rig.ctx, out, t, song, degree, len, held > 0)
  const notes = chordOf(song, id, degree)
  if (id === 'vox') voice(rig.ctx, out, t, notes, len, tr.sound, 0.55, 0.04, 0.16, prevDegree === null ? null : chordOf(song, id, prevDegree)[0])
  else synth[tr.sound](rig.ctx, out, t, notes, len, tr, prevDegree === null ? null : chordOf(song, id, prevDegree)[0], song.bpm)
}
export function playDrum(rig, song, id, value, t) {
  const out = rig.ch[id].input
  const g = HIT_GAIN[value]
  const { sound } = song.tracks[id]
  drum[id](rig.ctx, out, t, g, song.kit, sound, seconds(song))
  if (value === 4 && id !== 'fx') drum[id](rig.ctx, out, t + seconds(song) / 2, g * 0.75, song.kit)
}

/** Everything that sounds on one step of one pattern, except tracks `silent(id)` rules out. */
export function playStep(rig, song, pattern, step, time, silent = null) {
  const t = time + (step % 2 ? song.swing * seconds(song) * 0.66 : 0)
  for (const x of TRACKS) {
    if (silent?.(x.id)) continue
    const v = pattern[x.id][step]
    if (x.type === 'drum') {
      if (!v) continue
      playDrum(rig, song, x.id, v, t)
      if (x.id === 'kick' && song.pump > 0) {
        const p = rig.pump.gain
        p.cancelScheduledValues(t)
        p.setValueAtTime(Math.max(0.08, 1 - song.pump * 0.9 * HIT_GAIN[v]), t)
        p.linearRampToValueAtTime(1, t + Math.min(0.26, seconds(song) * 3))
      }
    } else if (v >= 0) {
      const row = pattern[x.id]
      let k = step - 1
      while (k > 0 && row[k] === HOLD) k--
      const before = k >= 0 ? row[k] : -1
      const joined = step - 1 > k || song.tracks[x.id].gate >= 0.7 // held up to here, or long enough to touch
      const slides = (x.id === 'bass' || x.id === 'vox' || x.id === 'lead') && before >= 0 && before !== v && joined
      playNote(rig, song, x.id, v, t, slides ? before : null, heldFor(row, step))
    }
  }
}

/** A single sung note, outside any song (the echo game, the record on the cover). */
export function singNote(ctx, out, midi, t, len, vowel = 'ah') {
  voice(ctx, out, t, [midi], len, vowel, 0.95, 0.04, 0.2)
}
export const drumHit = (ctx, out, id, t, g, kit = 'club') => drum[id](ctx, out, t, g, kit)
export { TRACK }
