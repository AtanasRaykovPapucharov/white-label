/* Six tasks from the band. Each looks at the track on the desk; when it holds,
   the task is done and the story's Sound fader starts one notch higher. */
import { TRACKS, isCut, newSong } from './model.js'
import { PRESETS } from './presets.js'

const on = (p, id, at) => at.every((i) => p[id][i] > 0)
const count = (row, min = 0) => row.filter((v) => v > min).length
const some = (song, fn) => song.patterns.some(fn)
const notes = (row) => row.filter((v) => v >= 0).length

/* Part of the track is already there, so there is something to play along with. */
const only = (song, ids) => {
  for (const p of song.patterns) for (const t of TRACKS) if (!ids.includes(t.id)) p[t.id].fill(t.type === 'drum' ? 0 : -1)
  return song
}
const title = (song) => Object.assign(song, { title: '' })

/** `base` puts a starting point on the desk; `track` is what to open first. */
export const LESSONS = [
  {
    id: 'four', base: () => title(only(PRESETS.house(), ['pad', 'bass'])),
    who: 'danny', track: 'kick',
    parts: [
      (s) => some(s, (p) => on(p, 'kick', [0, 4, 8, 12])),
      (s) => some(s, (p) => on(p, 'kick', [0, 4, 8, 12]) && on(p, 'ohat', [2, 6, 10, 14])),
    ],
  },
  {
    id: 'break', base: () => title(newSong({ bpm: 140, key: 5, patterns: [{ pad: [0, ...Array(15).fill(-1)] }] })),
    who: 'moss', track: 'snare',
    parts: [
      (s) => s.bpm >= 155,
      (s) => s.kit === 'break',
      (s) => some(s, (p) => on(p, 'snare', [4, 12]) && p.snare.some((v) => v >= 3) && !on(p, 'kick', [0, 4, 8, 12])),
    ],
  },
  {
    id: 'acid', base: () => title(Object.assign(only(PRESETS.house(), ['kick', 'ohat', 'clap']), { bpm: 130, scale: 'phrygian' })),
    who: 'priya', track: 'bass',
    parts: [
      (s) => s.tracks.bass.sound === 'acid',
      (s) => s.tracks.bass.res >= 0.65,
      (s) => some(s, (p) => notes(p.bass) >= 8),
    ],
  },
  {
    id: 'voice', base: () => title(only(PRESETS.house(), ['kick', 'ohat', 'hat', 'bass', 'pad'])),
    who: 'sunna', track: 'vox',
    parts: [
      (s) => some(s, (p) => notes(p.vox) >= 3),
      (s) => s.tracks.vox.space >= 0.6,
      (s) => some(s, (p) => notes(p.vox) >= 3 && count(p.kick) === 0),
    ],
  },
  {
    id: 'slow', base: () => title(newSong({ bpm: 120, key: 0, patterns: [{ kick: [2, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0] }] })),
    who: 'sunna', track: 'pad',
    parts: [
      (s) => s.bpm <= 95,
      (s) => s.swing >= 0.2,
      (s) => s.kit === 'dust' && some(s, (p) => count(p.snare) > 0 && (notes(p.pad) > 0 || notes(p.stab) > 0)),
    ],
  },
  {
    id: 'shape', base: () => title(Object.assign(PRESETS.house(), { chain: [0, 0, 0, 0] })),
    who: 'danny', track: null,
    parts: [
      (s) => s.chain.length >= 8,
      (s) => new Set(s.chain).size >= 3,
      (s) => {
        const busy = s.chain.map((i, bar) => TRACKS.filter((t) => !isCut(s.cuts[bar], t.id) && s.patterns[i][t.id].some((v) => (t.type === 'drum' ? v > 0 : v >= 0))).length)
        return Math.max(...busy) - Math.min(...busy) >= 3
      },
    ],
  },
]
export const progress = (lesson, song) => lesson.parts.map((fn) => fn(song))
