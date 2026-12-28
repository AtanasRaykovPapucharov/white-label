import { defineStore } from 'pinia'
import * as E from '@/story/engine'
import { SCENES, CHAPTERS, ENDINGS, STAT_MAX, chapterOf, povOf } from '@/story/book'
import { loadContent } from '@/story/content'
import { read, write, forget } from '@/services/storage'
import { useStudio } from './studio'
import { reportEnding } from '@/hub.js'

/* One reading at a time, written to disk after every step. `checkpoints` keeps
   the state at the start of each chapter, so a reader can go back and choose
   differently without starting over. */
export const useGame = defineStore('game', {
  state: () => {
    const save = read('save')
    return {
      save: E.isSave(save) ? save : null,
      checkpoints: read('checkpoints', {}),
      endings: read('endings', {}),
      readings: read('readings', 0),
      content: null,
      contentLocale: null,
    }
  },
  getters: {
    scene: (s) => (s.save ? SCENES[s.save.scene] : null),
    text: (s) => (s.save && s.content ? s.content.scenes[s.save.scene] : null),
    chapter: (s) => (s.save ? chapterOf(s.save.scene) : null),
    pov: (s) => (s.save ? povOf(s.save.scene) : 'danny'),
    world: () => ({ hasTrack: useStudio().library.length > 0 }),
    choices() {
      return this.save ? E.choicesOf(this.save, this.world) : []
    },
    paragraphs() {
      return (this.text?.text ?? [])
        .filter((p) => typeof p === 'string' || E.meets(this.save, p.if, this.world))
        .map((p) => (typeof p === 'string' ? p : p.t))
    },
    found: (s) => ENDINGS.filter((id) => s.endings[id]).length,
    reached: (s) => CHAPTERS.filter((c) => s.checkpoints[c.id]).map((c) => c.id),
  },
  actions: {
    async loadText(locale) {
      const { default: content } = await loadContent[locale]()
      this.content = content
      this.contentLocale = locale
    },
    commit(next) {
      const from = this.chapter?.id
      this.save = next
      const here = chapterOf(next.scene)
      if (here.id !== from && next.scene === here.start) {
        this.checkpoints = { ...this.checkpoints, [here.id]: next }
        write('checkpoints', this.checkpoints)
      }
      const { ending } = SCENES[next.scene]
      if (ending) {
        this.readings++
        if (!this.endings[ending]) reportEnding(ending) // Game Book Hub: откритият финал в профила
        this.endings = { ...this.endings, [ending]: this.endings[ending] ?? new Date().toISOString() }
        write('endings', this.endings)
        write('readings', this.readings)
      }
      write('save', next)
    },
    begin() {
      const s = E.newSave(this.readings > 0)
      s.stats.sound = Math.min(6, s.stats.sound + useStudio().lessonsDone)
      this.save = null
      this.commit(s)
    },
    choose(id) {
      this.commit(E.choose(this.save, id, this.world))
    },
    goOn() {
      this.commit(E.goOn(this.save, this.world))
    },
    finishTest(won) {
      this.commit(E.finishTest(this.save, won))
    },
    nameBand(name) {
      this.commit({ ...this.save, band: name.trim().slice(0, 28) })
    },
    goTo(chapterId) {
      const point = this.checkpoints[chapterId]
      if (!E.isSave(point)) return
      this.save = { ...point, delta: null }
      write('save', this.save)
    },
    /** A finished studio task: Sound goes up by one in the reading under way. */
    lessonReward() {
      if (!this.save || this.scene.ending) return
      const stats = { ...this.save.stats, sound: Math.min(STAT_MAX, this.save.stats.sound + 1) }
      this.save = { ...this.save, stats }
      write('save', this.save)
    },
    reset() {
      Object.assign(this, { save: null, checkpoints: {}, endings: {}, readings: 0 })
      ;['save', 'checkpoints', 'endings', 'readings'].forEach(forget)
    },
  },
})
