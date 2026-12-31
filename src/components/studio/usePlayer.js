import { computed, onBeforeUnmount, ref } from 'vue'
import { onBar, onChange, play, position, setClick, setFx, setSweep, stopFor } from '@/studio/engine'
import { MAX_BARS, PARTS } from '@/studio/model'
import { useStudio } from '@/stores/studio'

/** The studio's transport: what plays, where the playhead is, the live effects
    and the recording of a performance. */
export function usePlayer() {
  const studio = useStudio()
  const playing = ref(false)
  const mode = ref('pattern')
  const step = ref(-1)
  const bar = ref(-1)
  const heard = ref(-1) // the pattern sounding now; the chosen one follows on the bar line
  const sweep = ref(0)
  const take = ref(null) // bars recorded so far, or null
  let raf = 0

  const off = onChange((s) => {
    playing.value = s.owner === 'studio'
    if (!playing.value) keep()
    cancelAnimationFrame(raf)
    frame()
  })
  function start(from = 0) {
    play(studio.song, { owner: 'studio', mode: mode.value, pattern: () => studio.pattern, bar: from, tone: sweep.value })
  }
  const toggle = () => (playing.value ? stopFor('studio') : start())
  function setMode(m, from = 0) {
    if (take.value) return finish()
    mode.value = m
    if (playing.value) start(from)
  }
  /** Loops the chosen pattern, from wherever we were. */
  function loop() {
    if (!playing.value || mode.value !== 'pattern') {
      mode.value = 'pattern'
      start()
    }
  }
  function setFilter(x) {
    sweep.value = Math.abs(x) < 0.06 ? 0 : x
    setSweep(sweep.value)
  }

  /* ---------- recording a performance ---------- */
  function record() {
    mode.value = 'pattern'
    start() // from the top, so the first bar is the first bar
    take.value = []
    const note = (pattern) => {
      if (!take.value) return
      if (take.value.length >= MAX_BARS) return void setTimeout(finish)
      take.value.push({ pattern, cuts: PARTS.reduce((m, p, i) => (studio.partOn(p) ? m : m | (1 << i)), 0) })
    }
    note(studio.pattern)
    onBar(note)
  }
  let whenKept = null
  const onKept = (fn) => (whenKept = fn)
  function keep() {
    const bars = take.value ?? []
    take.value = null
    onBar(null)
    if (!bars.length) return false
    studio.keepTake(bars)
    mode.value = 'song'
    whenKept?.(bars.length)
    return true
  }
  function finish() {
    if (keep()) start()
  }

  /* runs only while something sounds: an idle studio should not warm the phone */
  function frame() {
    const p = playing.value ? position() : null
    step.value = p ? p.step : -1
    heard.value = p ? p.pattern : -1
    bar.value = p && mode.value === 'song' ? p.bar : -1
    if (playing.value) raf = requestAnimationFrame(frame)
  }
  // the playhead over the pattern on screen, and only while that one is heard
  const here = computed(() => (heard.value === studio.pattern ? step.value : -1))
  onBeforeUnmount(() => {
    cancelAnimationFrame(raf)
    keep()
    off()
    stopFor('studio', 0.5)
  })
  return { playing, mode, step, here, bar, heard, sweep, take, start, toggle, setMode, loop, setFilter, setFx, setClick, record, finish, onKept }
}
