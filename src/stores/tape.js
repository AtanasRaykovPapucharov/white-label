import { defineStore } from 'pinia'
import { i18n } from '@/boot/i18n'
import { onChange, renderWav, stop as stopEngine } from '@/studio/engine'
import { coverOf, drawCover, toBlob } from '@/studio/cover'
import { useStudio } from './studio'
import { useGame } from './game'

/* The tape deck: saved tracks as real audio, one after another. Live playback stops
   when a phone locks its screen; a recording goes on, with its title and sleeve on the
   lock screen. Each track is rendered when its turn comes and kept for a while. */
const KEEP = 4
const rendered = new Map() // fingerprint → { url, art }
let el = null
let turn = 0

const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA='
const print = (s) => JSON.stringify({ ...s, title: '', cover: 0 })
function remember(key, value) {
  rendered.set(key, value)
  for (const old of [...rendered.keys()].slice(0, -KEEP)) {
    URL.revokeObjectURL(rendered.get(old).url)
    rendered.delete(old)
  }
}

export const useTape = defineStore('tape', {
  state: () => ({ id: null, playing: false, working: false, failed: false, at: 0, length: 0 }),
  getters: {
    list: () => useStudio().library,
    song() {
      return this.list.find((s) => s.id === this.id) ?? null
    },
  },
  actions: {
    deck() {
      if (el) return el
      el = new Audio()
      el.preload = 'auto'
      const real = () => el.src.startsWith('blob:')
      el.addEventListener('timeupdate', () => real() && (this.at = el.currentTime))
      el.addEventListener('durationchange', () => real() && Number.isFinite(el.duration) && (this.length = el.duration))
      el.addEventListener('play', () => real() && (this.playing = true))
      el.addEventListener('pause', () => real() && (this.playing = false))
      el.addEventListener('ended', () => real() && this.step(1))
      // anything played live (the studio, the story, the record on the cover) has the floor
      onChange((s) => s.playing && this.pause())
      const ms = navigator.mediaSession
      const on = (action, fn) => {
        try {
          ms?.setActionHandler(action, fn)
        } catch {
          /* not every browser knows every button */
        }
      }
      on('play', () => el.play())
      on('pause', () => el.pause())
      on('nexttrack', () => this.step(1))
      on('previoustrack', () => this.step(-1))
      on('seekto', (e) => this.seek(e.seekTime))
      return el
    },
    async load(id) {
      const song = this.list.find((s) => s.id === id)
      if (!song) return this.eject()
      const mine = ++turn
      const deck = this.deck()
      stopEngine(0.2)
      Object.assign(this, { id, at: 0, length: 0, working: true, failed: false })
      // the tap that started this must reach the element now, or a phone will refuse later
      if (!deck.src) {
        deck.src = SILENCE
        deck.play().catch(() => {})
      } else deck.pause()
      const key = print(song)
      try {
        if (!rendered.has(key)) remember(key, { url: URL.createObjectURL(await renderWav(JSON.parse(JSON.stringify(song)))) })
        if (mine !== turn) return
        deck.src = rendered.get(key).url
        this.working = false
        await deck.play()
        this.label(song)
      } catch (e) {
        if (mine !== turn) return
        this.working = false
        this.playing = false
        if (e.name !== 'NotAllowedError' && e.name !== 'AbortError') this.failed = true
      }
    },
    async label(song) {
      if (!('mediaSession' in navigator)) return
      const title = song.title || i18n.global.t('studio.untitled')
      const artist = useGame().save?.band || i18n.global.t('title')
      const set = (artwork = []) => (navigator.mediaSession.metadata = new window.MediaMetadata({ title, artist, album: i18n.global.t('title'), artwork }))
      set()
      try {
        const png = await toBlob(await drawCover({ title, by: artist, cover: coverOf(song) }, 512))
        if (this.id === song.id) set([{ src: URL.createObjectURL(png), sizes: '512x512', type: 'image/png' }])
      } catch {
        /* the title alone will do */
      }
    },
    toggle() {
      if (this.working) return
      if (el?.src.startsWith('blob:')) {
        if (el.paused) {
          stopEngine(0.2)
          el.play().catch(() => (this.failed = true))
        } else el.pause()
      } else this.load(this.id)
    },
    pause() {
      if (this.working) turn++
      this.working = false
      el?.pause()
    },
    step(d) {
      const i = this.list.findIndex((s) => s.id === this.id)
      if (this.list.length) this.load(this.list[(i + d + this.list.length) % this.list.length].id)
    },
    seek(s) {
      if (el && Number.isFinite(s)) el.currentTime = this.at = s
    },
    eject() {
      turn++
      el?.pause()
      Object.assign(this, { id: null, playing: false, working: false, at: 0, length: 0 })
    },
  },
})
