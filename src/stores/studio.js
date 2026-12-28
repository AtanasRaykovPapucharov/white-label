import { defineStore } from 'pinia'
import { PRESETS } from '@/studio/presets'
import { LESSONS, progress } from '@/studio/lessons'
import { STEPS, MAX_BARS, TRACK, cleanSong, copySong, emptyPattern, isEmptySong, newSong } from '@/studio/model'
import { read, write } from '@/services/storage'
import { useGame } from './game'

const HISTORY = 60
let draftTimer = 0

/** A track from this browser: checked like an imported one, but it keeps its id. */
function restore(raw) {
  const song = cleanSong(raw)
  if (song && raw.id) song.id = String(raw.id)
  return song
}
const savedTracks = () => {
  const list = read('library', [])
  return Array.isArray(list) ? list.map(restore).filter(Boolean) : []
}

export const useStudio = defineStore('studio', {
  state: () => {
    const song = restore(read('draft'))
    return {
      song: song ?? PRESETS.house(),
      library: savedTracks(),
      bandId: read('band-track'),
      done: read('lessons', {}),
      lesson: null, // the id of the task on the desk
      pattern: 0,
      track: 'kick',
      past: [],
      future: [],
      justDone: null, // { id, at } – for the toast
      stroke: null, // edits of one drag are undone together
    }
  },
  getters: {
    lessonsDone: (s) => LESSONS.filter((l) => s.done[l.id]).length,
    lessonNow: (s) => LESSONS.find((l) => l.id === s.lesson) ?? null,
    lessonParts() {
      return this.lessonNow ? progress(this.lessonNow, this.song) : []
    },
    bandTrack: (s) => s.library.find((x) => x.id === s.bandId) ?? s.library[0] ?? null,
    steps: (s) => s.song.patterns[s.pattern],
  },
  actions: {
    /* ---------- editing ---------- */
    edit(fn, stroke = null) {
      if (!stroke || stroke !== this.stroke) {
        this.past.push(JSON.stringify(this.song))
        if (this.past.length > HISTORY) this.past.shift()
        this.future = []
      }
      this.stroke = stroke
      fn(this.song)
      this.keep()
      this.checkLesson()
    },
    endStroke() {
      this.stroke = null
    },
    keep() {
      clearTimeout(draftTimer)
      draftTimer = setTimeout(() => write('draft', this.song), 250)
    },
    swap(from, to) {
      if (!from.length) return
      to.push(JSON.stringify(this.song))
      this.replace(JSON.parse(from.pop()))
    },
    undo() {
      this.swap(this.past, this.future)
    },
    redo() {
      this.swap(this.future, this.past)
    },
    /** Same object, new contents – the player keeps reading it while it plays. */
    replace(data) {
      Object.assign(this.song, data)
      this.stroke = null
      this.keep()
    },
    setStep(step, value, stroke) {
      const { track, pattern } = this
      this.edit((s) => (s.patterns[pattern][track][step] = value), stroke)
    },
    setTrack(id, patch, stroke) {
      this.edit((s) => Object.assign(s.tracks[id], patch), stroke)
    },
    set(patch, stroke) {
      this.edit((s) => Object.assign(s, patch), stroke)
    },
    clearPattern() {
      this.edit((s) => (s.patterns[this.pattern] = emptyPattern()))
    },
    clearTrack() {
      const t = TRACK[this.track]
      this.edit((s) => (s.patterns[this.pattern][t.id] = Array(STEPS).fill(t.type === 'drum' ? 0 : -1)))
    },
    copyPattern(to) {
      this.edit((s) => (s.patterns[to] = JSON.parse(JSON.stringify(s.patterns[this.pattern]))))
      this.pattern = to
    },
    /** A musical guess: hits on likely steps, notes that mostly move by step. */
    surprise() {
      const t = TRACK[this.track]
      const row = Array(STEPS).fill(t.type === 'drum' ? 0 : -1)
      if (t.type === 'drum') {
        const odds = {
          kick: (i) => (i % 4 === 0 ? 0.85 : i % 2 === 0 ? 0.22 : 0.08), snare: (i) => (i % 8 === 4 ? 0.97 : 0.1), clap: (i) => (i % 8 === 4 ? 0.9 : 0.04),
          hat: (i) => (i % 2 === 0 ? 0.8 : 0.4), ohat: (i) => (i % 4 === 2 ? 0.7 : 0.03), perc: () => 0.28,
        }[t.id]
        for (let i = 0; i < STEPS; i++) if (Math.random() < odds(i)) row[i] = i % 4 === 0 ? 2 : i % 2 ? 3 : 1
      } else {
        const long = ['pad', 'vox'].includes(t.id)
        let n = [0, 2, 4][Math.floor(Math.random() * 3)]
        for (let i = 0; i < STEPS; i++) {
          if (t.id === 'pad' ? i > 0 : Math.random() > (long ? (i % 4 ? 0.06 : 0.8) : i % 2 ? 0.28 : 0.55)) continue
          row[i] = n
          n = Math.max(0, Math.min(9, n + [-2, -1, -1, 1, 1, 2, 4, -4][Math.floor(Math.random() * 8)]))
        }
      }
      this.edit((s) => (s.patterns[this.pattern][t.id] = row))
    },

    /* ---------- arrangement ---------- */
    setChain(chain) {
      this.edit((s) => (s.chain = chain.slice(0, MAX_BARS)))
    },

    /* ---------- opening and saving ---------- */
    open(song) {
      this.past.push(JSON.stringify(this.song))
      this.future = []
      const copy = copySong(song)
      this.replace(copy)
      this.pattern = 0
      this.lesson = null
    },
    openPreset(id) {
      this.open(PRESETS[id]())
    },
    openEmpty() {
      this.open(newSong())
    },
    save(title) {
      if (isEmptySong(this.song)) return 'empty'
      this.song.title = title
      const copy = copySong(this.song)
      const at = this.library.findIndex((x) => x.id === copy.id)
      if (at >= 0) this.library.splice(at, 1, copy)
      else this.library.unshift(copy)
      if (!this.bandId) this.setBand(copy.id)
      this.keep()
      return write('library', this.library) ? 'ok' : 'full'
    },
    remove(id) {
      this.library = this.library.filter((x) => x.id !== id)
      if (this.bandId === id) this.setBand(this.library[0]?.id ?? null)
      write('library', this.library)
    },
    setBand(id) {
      this.bandId = id
      write('band-track', id)
    },

    /* ---------- tasks ---------- */
    startLesson(id) {
      const lesson = LESSONS.find((l) => l.id === id)
      this.open(lesson.base())
      this.lesson = id
      if (lesson.track) this.track = lesson.track
    },
    leaveLesson() {
      this.lesson = null
    },
    checkLesson() {
      const l = this.lessonNow
      if (!l || !this.lessonParts.every(Boolean)) return
      const first = !this.done[l.id]
      this.done = { ...this.done, [l.id]: true }
      this.lesson = null
      write('lessons', this.done)
      if (first) useGame().lessonReward()
      this.justDone = { id: l.id, at: Date.now() }
    },
  },
})
