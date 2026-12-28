import { onBeforeUnmount, onMounted, ref } from 'vue'
import { onChange, play, position, setSweep, stopFor } from '@/studio/engine'
import { useStudio } from '@/stores/studio'

/** The studio's transport: what plays, where the playhead is, the big filter. */
export function usePlayer() {
  const studio = useStudio()
  const playing = ref(false)
  const mode = ref('pattern')
  const step = ref(-1)
  const bar = ref(-1)
  const sweep = ref(0)
  let raf = 0

  const off = onChange((s) => (playing.value = s.owner === 'studio'))
  function start(from = 0) {
    play(studio.song, { owner: 'studio', mode: mode.value, pattern: () => studio.pattern, bar: from, tone: sweep.value })
  }
  const toggle = () => (playing.value ? stopFor('studio') : start())
  function setMode(m, from = 0) {
    mode.value = m
    if (playing.value) start(from)
  }
  function setFilter(x) {
    sweep.value = Math.abs(x) < 0.06 ? 0 : x
    setSweep(sweep.value)
  }
  function frame() {
    const p = playing.value ? position() : null
    step.value = p ? p.step : -1
    bar.value = p && mode.value === 'song' ? p.bar : -1
    raf = requestAnimationFrame(frame)
  }
  onMounted(() => (raf = requestAnimationFrame(frame)))
  onBeforeUnmount(() => {
    cancelAnimationFrame(raf)
    off()
    stopFor('studio', 0.5)
  })
  return { playing, mode, step, bar, sweep, start, toggle, setMode, setFilter }
}
