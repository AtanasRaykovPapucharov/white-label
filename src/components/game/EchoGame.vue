<template>
  <div class="game">
    <h3>{{ t('game.echoTitle') }}</h3>
    <p v-if="phase === 'ready'">{{ t('game.echoHelp') }}</p>
    <template v-else>
      <div class="status">
        <b aria-live="polite">{{ t(phase === 'listen' ? (missed ? 'game.miss' : 'game.listen') : 'game.yourTurn') }}</b>
        <span>{{ t('game.round', { n: round + 1, all: rounds.length }) }}</span>
      </div>
      <div class="pads" :class="phase">
        <button v-for="(m, i) in scale" :key="m" type="button" :class="{ lit: lit === i, bad: bad === i }" :style="{ '--h': 38 + i * 13 + '%', '--c': colors[i] }" :disabled="phase !== 'repeat'" :aria-label="t('game.note', { n: i + 1 })" @click="tap(i)"><i /></button>
      </div>
      <div class="dots" aria-hidden="true"><i v-for="n in rounds[round]" :key="n" :class="{ on: phase === 'repeat' && n <= at }" /><span class="lives"><q-icon v-for="n in 3" :key="n" name="favorite" size="22px" :class="{ gone: n > 3 - misses }" /></span></div>
    </template>
  </div>
  <button v-if="phase === 'ready'" class="btn" type="button" @click="start">{{ t('game.start') }}</button>
</template>

<script setup>
import { onBeforeUnmount, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { sing, stop } from '@/studio/engine'

const props = defineProps({ hard: Boolean, sound: Boolean })
const emit = defineEmits(['done', 'started'])
const { t } = useI18n()

const scale = [57, 60, 62, 64, 69]
const colors = ['#ff9b21', '#ff6f9f', '#b79cff', '#9cc4ff', '#4fd2c2']
const rounds = props.hard ? [4, 5, 6] : [3, 4, 5]
const phase = ref('ready')
const round = ref(0)
const at = ref(0)
const misses = ref(0)
const missed = ref(false)
const lit = ref(-1)
const bad = ref(-1)
let tune = []
let timers = []
const later = (fn, ms) => timers.push(setTimeout(fn, ms))

function flash(i, ms = 330) {
  lit.value = i
  if (props.sound) sing(scale[i], ms / 1000)
  later(() => lit.value === i && (lit.value = -1), ms)
}
function compose(n) {
  const out = [Math.floor(Math.random() * 5)]
  while (out.length < n) {
    const next = Math.floor(Math.random() * 5)
    if (next !== out.at(-1)) out.push(next)
  }
  return out
}
function show() {
  phase.value = 'listen'
  at.value = 0
  const gap = props.hard ? 470 : 560
  tune.forEach((n, i) => later(() => flash(n), 700 + i * gap))
  later(() => ((phase.value = 'repeat'), (missed.value = false)), 750 + tune.length * gap)
}
function start() {
  stop(0.4)
  tune = compose(rounds[0])
  show()
  emit('started')
}
function tap(i) {
  if (phase.value !== 'repeat') return
  if (i !== tune[at.value]) {
    bad.value = i
    later(() => (bad.value = -1), 400)
    missed.value = true
    if (++misses.value > 2) return later(() => emit('done', false), 700)
    return show()
  }
  flash(i, 260)
  if (++at.value < tune.length) return
  if (round.value === rounds.length - 1) {
    phase.value = 'end'
    return later(() => emit('done', true), 700)
  }
  phase.value = 'listen'
  later(() => {
    round.value++
    tune = compose(rounds[round.value])
    show()
  }, 700)
}
onBeforeUnmount(() => timers.forEach(clearTimeout))
</script>

<style lang="scss" scoped>
.status { display: flex; justify-content: space-between; font-size: 1.1rem; margin-bottom: 10px; }
.pads { display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; height: 190px; }
.pads button { display: flex; align-items: flex-end; border: 0; padding: 0; background: #2a1c55; cursor: pointer; }
.pads i { width: 100%; height: var(--h); background: var(--c); opacity: 0.42; }
.pads.repeat i, .pads.end i { opacity: 0.8; }
.pads .lit { background: #fff; i { opacity: 1; } }
.pads .bad { background: #c8324a; }
.dots { display: flex; gap: 8px; align-items: center; margin-top: 12px; min-height: 24px; > i { width: 14px; height: 14px; border-radius: 50%; border: 2px solid #fff; } .on { background: #fff; } }
.lives { margin-left: auto; color: #ff6f9f; .gone { opacity: 0.25; } }
</style>
