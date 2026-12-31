import { defineStore } from 'pinia'
import { PRESETS } from '@/studio/presets'
import { makeDaily, makePart, makeRow, makeSong } from '@/studio/ideas'
import { LESSONS, progress } from '@/studio/lessons'
import { HOLD, KITS, REST, STEPS, MAX_BARS, TRACK, cleanSong, copySong, emptyPattern, isEmptySong, newSong } from '@/studio/model'
import { read, write } from '@/services/storage'
import { sweepSamples } from '@/services/samples'
import { reportLesson } from '@/hub.js'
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
      draftTimer = setTimeout(() => this.flush(), 250)
    },
    /** Also called when the app is put away: a phone may never bring it back. */
    flush() {
      clearTimeout(draftTimer)
      write('draft', this.song)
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
    /** A new row for the track in hand, in the style of the song. */
    surprise() {
      this.edit((s) => (s.patterns[this.pattern][this.track] = makeRow(s, this.track, this.pattern)))
    },

    /* ---------- notes: placing, holding, removing ---------- */
    placeNote(step, note, stroke) {
      this.edit((s) => {
        const row = s.patterns[this.pattern][this.track]
        for (let k = step + 1; row[k] === HOLD; k++) row[k] = REST // what was held through here ends here
        row[step] = note
      }, stroke)
    },
    /** Stretches the note that starts at `from` so that it lasts through `to`. */
    holdNote(from, to, stroke) {
      this.edit((s) => {
        const row = s.patterns[this.pattern][this.track]
        for (let k = from + 1; k <= to; k++) row[k] = HOLD
        for (let k = to + 1; row[k] === HOLD; k++) row[k] = REST
      }, stroke)
    },
    /** On a note: removes it. On its tail: shortens it to there. */
    cutNote(step, stroke) {
      this.edit((s) => {
        const row = s.patterns[this.pattern][this.track]
        for (let k = step + 1; row[k] === HOLD; k++) row[k] = REST
        row[step] = REST
      }, stroke)
    },

    /* ---------- whole parts ---------- */
    partOn(part) {
      return part.tracks.some((id) => !this.song.tracks[id].mute)
    },
    togglePart(part) {
      const mute = this.partOn(part)
      this.edit((s) => part.tracks.forEach((id) => (s.tracks[id].mute = mute)))
    },
    newIdea(part) {
      this.edit((s) => {
        Object.assign(s.patterns[this.pattern], makePart(s, part.id, this.pattern))
        part.tracks.forEach((id) => (s.tracks[id].mute = false))
      })
    },
    nextSound(part) {
      if (part.id === 'beat') return this.set({ kit: KITS[(KITS.indexOf(this.song.kit) + 1) % KITS.length] })
      const { sounds } = TRACK[part.id]
      this.setTrack(part.id, { sound: sounds[(sounds.indexOf(this.song.tracks[part.id].sound) + 1) % sounds.length] })
    },

    /* ---------- a recording ---------- */
    /** Puts it on the desk; if nothing plays it yet, a pattern is suggested right away. */
    useSample(id) {
      this.edit((s) => {
        s.sample = id
        s.tracks.smp.mute = false
        if (s.patterns.some((p) => p.smp.some((v) => v >= 0))) return
        s.tracks.smp.sound = ['jungle', 'garage', 'acid'].includes(s.genre) ? 'slice' : 'pitch'
        s.patterns.forEach((p, i) => Object.assign(p, makePart(s, 'smp', i)))
      })
    },
    dropSample() {
      this.edit((s) => {
        s.sample = null
        for (const p of s.patterns) p.smp.fill(REST)
      })
    },

    /* ---------- arrangement ---------- */
    setChain(chain, cuts = []) {
      this.edit((s) => {
        s.chain = chain.slice(0, MAX_BARS)
        s.cuts = s.chain.map((_, i) => cuts[i] ?? 0)
      })
    },
    /** Something played by hand becomes the arrangement; the mutes it used are let go. */
    keepTake(take) {
      this.edit((s) => {
        s.chain = take.slice(0, MAX_BARS).map((b) => b.pattern)
        s.cuts = take.slice(0, MAX_BARS).map((b) => b.cuts)
        for (const id in s.tracks) s.tracks[id].mute = false
      })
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
    makeNew(genre, length, title) {
      this.open(makeSong(genre, length, title))
    },
    openDaily(day, title) {
      this.open(makeDaily(day, title))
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
      navigator.storage?.persist?.().catch(() => {}) // ask the browser not to clear saved tracks
      return write('library', this.library) ? 'ok' : 'full'
    },
    remove(id) {
      this.library = this.library.filter((x) => x.id !== id)
      if (this.bandId === id) this.setBand(this.library[0]?.id ?? null)
      write('library', this.library)
      this.tidy()
    },
    /** Changes a saved track without opening it. */
    patchSaved(id, patch) {
      const s = this.library.find((x) => x.id === id)
      if (!s) return
      Object.assign(s, patch)
      if (this.song.id === id) Object.assign(this.song, patch)
      write('library', this.library)
      this.keep()
    },
    /** Recordings nobody uses any more are let go. */
    tidy() {
      const used = [this.song, ...this.library].map((s) => s.sample).filter(Boolean)
      const undoable = [...this.past, ...this.future].join('')
      return sweepSamples((id) => used.includes(id) || undoable.includes(id))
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
      if (first) {
        useGame().lessonReward()
        reportLesson(l.id)
      }
      this.justDone = { id: l.id, at: Date.now() }
    },
  },
})
