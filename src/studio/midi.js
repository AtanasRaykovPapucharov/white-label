/* A standard MIDI file (type 1) of the whole arrangement, for finishing a track in
   any other program: one tempo track, one track per instrument, drums on channel 10. */
import { HIT_GAIN, STEPS, TRACKS, chordOf, heldFor, isCut } from './model.js'

const TICKS = 480 // per beat
const STEP = TICKS / 4
const DRUM_KEYS = { kick: 36, snare: 38, clap: 39, hat: 42, ohat: 46, perc: 37, fx: 49 }

const vlq = (n) => {
  const out = [n & 127]
  while ((n >>= 7)) out.unshift((n & 127) | 128)
  return out
}
const u32 = (n) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]
const text = (s) => [...new TextEncoder().encode(s)]
function chunk(events) {
  const body = []
  let at = 0
  events.sort((a, b) => a.t - b.t || a.off - b.off)
  for (const e of events) {
    body.push(...vlq(Math.max(0, e.t - at)), ...e.d)
    at = Math.max(at, e.t)
  }
  body.push(0, 0xff, 0x2f, 0)
  return [...text('MTrk'), ...u32(body.length), ...body]
}
const meta = (type, data) => ({ t: 0, off: 0, d: [0xff, type, ...vlq(data.length), ...data] })

export function midiFile(song, names = {}) {
  const tempo = Math.round(60000000 / song.bpm)
  const chunks = [chunk([meta(3, text(song.title || 'White Label')), meta(0x51, [(tempo >> 16) & 255, (tempo >> 8) & 255, tempo & 255]), meta(0x58, [4, 2, 24, 8])])]
  let channel = 0
  for (const tr of TRACKS) {
    if (tr.id === 'smp' && song.tracks.smp.sound === 'slice') continue // slices are not notes
    const drum = tr.type === 'drum'
    const ch = drum ? 9 : channel++
    const { gate } = song.tracks[tr.id]
    const events = [meta(3, text(names[tr.id] ?? tr.id))]
    song.chain.forEach((p, bar) => {
      if (isCut(song.cuts[bar], tr.id)) return
      const row = song.patterns[p][tr.id]
      row.forEach((v, s) => {
        if (drum ? !v : v < 0) return
        const t = Math.round((bar * STEPS + s + (s % 2 ? song.swing * 0.66 : 0)) * STEP)
        const held = drum ? 0 : heldFor(row, s)
        const len = Math.max(20, Math.round((drum ? 0.5 : held ? held + 0.95 : gate * 0.96) * STEP))
        const vel = Math.round((drum ? HIT_GAIN[v] : 0.75) * 127)
        const hits = drum && v === 4 ? [0, STEP / 2] : [0]
        for (const dt of hits)
          for (const key of drum ? [DRUM_KEYS[tr.id]] : chordOf(song, tr.id, v)) {
            events.push({ t: t + dt, off: 1, d: [0x90 | ch, key, vel] })
            events.push({ t: t + dt + (hits.length > 1 ? STEP / 3 : len), off: 0, d: [0x80 | ch, key, 0] })
          }
      })
    })
    if (events.length > 1) chunks.push(chunk(events))
  }
  const head = [...text('MThd'), ...u32(6), 0, 1, 0, chunks.length, (TICKS >> 8) & 255, TICKS & 255]
  return new Blob([new Uint8Array([...head, ...chunks.flat()])], { type: 'audio/midi' })
}
