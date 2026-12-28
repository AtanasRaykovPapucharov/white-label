<template>
  <div class="game" :class="{ locked: together }">
    <h3>{{ t('game.beatTitle') }}</h3>
    <p v-if="phase === 'ready'">{{ t('game.beatHelp') }}</p>
    <template v-else>
      <div class="lanes" aria-hidden="true">
        <span class="lbl">{{ t('game.playing') }}</span>
        <div class="lane a"><i v-for="m in marksA" :key="m.n" :class="{ one: m.n % 4 === 0 }" :style="{ left: m.x + '%' }" /></div>
        <div class="lane b"><i v-for="m in marksB" :key="m.n" :class="{ one: m.n % 4 === 0 }" :style="{ left: m.x + '%' }" /></div>
        <span class="lbl">{{ t('game.incoming') }}</span>
        <div class="needle" />
      </div>
      <div class="status">
        <b aria-live="polite">{{ t('game.' + hint) }}</b><span>{{ t('game.time', { n: Math.ceil(left) }) }}</span>
      </div>
      <div class="hold" role="progressbar" :aria-label="t('game.hold')" :aria-valuenow="Math.round(held * 100)" aria-valuemin="0" aria-valuemax="100"><i :style="{ width: held * 100 + '%' }" /></div>
      <div class="pitch">
        <span id="pitch-l">{{ t('game.pitch') }}</span><output>{{ pitch > 0 ? '+' : pitch < 0 ? '−' : '' }}{{ Math.abs(pitch).toFixed(1) }}%</output>
        <q-slider v-model="pitch" :min="-8" :max="8" :step="0.1" aria-labelledby="pitch-l" thumb-size="34px" track-size="8px" class="slide tint" :style="{ '--tint': '#ff4f8b' }" />
      </div>
      <div class="nudge">
        <button type="button" class="btn btn--line btn--small" @click="nudge(-0.04)"><q-icon name="fast_rewind" size="22px" />{{ t('game.nudgeBack') }}</button>
        <button type="button" class="btn btn--line btn--small" @click="nudge(0.04)">{{ t('game.nudgeOn') }}<q-icon name="fast_forward" size="22px" /></button>
      </div>
    </template>
  </div>
  <button v-if="phase === 'ready'" class="btn" type="button" @click="start">{{ t('game.start') }}</button>
</template>

<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { audio, hit, stop } from '@/studio/engine'

const props = defineProps({ hard: Boolean, sound: Boolean })
const emit = defineEmits(['done', 'started'])
const { t } = useI18n()

const BPM = props.hard ? 164 : 128
const TIME = props.hard ? 45 : 50
const phase = ref('ready')
const pitch = ref(0)
const left = ref(TIME)
const held = ref(0)
const a = ref(0)
const b = ref(0)
// the incoming record is off by this much; the reader has to undo it
const wrong = (Math.random() < 0.5 ? -1 : 1) * (3 + Math.random() * 3)
let raf = 0
let last = 0
let clock = 0
let planned = { a: -1, b: -1 }

const speedB = () => BPM * (1 + wrong / 100) * (1 + pitch.value / 100)
const speedA = () => BPM * (props.hard ? 1 + Math.sin(clock * 0.45) * 0.008 : 1)
const gap = computed(() => { const d = (b.value - a.value) % 1; return d > 0.5 ? d - 1 : d < -0.5 ? d + 1 : d })
const drift = ref(0)
const together = computed(() => Math.abs(gap.value) < (props.hard ? 0.085 : 0.1) && Math.abs(drift.value) < (props.hard ? 1.5 : 1.2))
const hint = computed(() => together.value ? 'locked' : Math.abs(drift.value) < 1.2 ? 'close' : drift.value > 0 ? 'faster' : 'slower')

const marks = (pos) => Array.from({ length: 6 }, (_, i) => { const n = Math.floor(pos) - 2 + i; return { n, x: 50 + (n - pos) * 22 } })
const marksA = computed(() => marks(a.value))
const marksB = computed(() => marks(b.value))

function plan(which, pos, bpm, kit) {
  const next = Math.floor(pos * 2) + 1
  const wait = ((next / 2 - pos) * 60) / bpm
  if (planned[which] >= next || wait > 0.07) return
  planned[which] = next
  if (!props.sound) return
  if (next % 2) hit('hat', wait, 0.32, kit)
  else hit(which === 'a' ? 'kick' : next % 4 ? 'snare' : 'kick', wait, which === 'a' ? 0.75 : 0.6, kit)
}
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000)
  last = now
  clock += dt
  left.value -= dt
  a.value += (speedA() / 60) * dt
  b.value += (speedB() / 60) * dt
  drift.value = speedB() - speedA()
  plan('a', a.value, speedA(), 'club')
  plan('b', b.value, speedB(), 'break')
  held.value = Math.max(0, Math.min(1, held.value + (together.value ? dt / 3 : -dt / 4)))
  if (held.value >= 1) return finish(true)
  if (left.value <= 0) return finish(false)
  raf = requestAnimationFrame(frame)
}
const nudge = (d) => (b.value += d)
function start() {
  stop(0.2)
  if (props.sound) audio()
  phase.value = 'play'
  b.value = 0.3
  last = performance.now()
  raf = requestAnimationFrame(frame)
  emit('started')
}
function finish(won) {
  cancelAnimationFrame(raf)
  emit('done', won)
}
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<style lang="scss" scoped>
.lanes { position: relative; margin: 6px 0 12px; }
.lbl { font-weight: 650; color: #c9bff0; }
.lane { position: relative; height: 50px; overflow: hidden; background: #2a1c55; }
.lane i { position: absolute; bottom: 0; width: 8px; height: 60%; margin-left: -4px; background: #ff9b21; }
.lane i.one { height: 100%; }
.lane.b { margin-top: 3px; }
.lane.b i { background: #9cc4ff; bottom: auto; top: 0; }
.locked .lane i { background: #fff; }
.needle { position: absolute; left: 50%; top: 20px; bottom: 20px; width: 2px; background: #ff4f8b; }
.status { display: flex; justify-content: space-between; font-size: 1.1rem; }
.hold { height: 14px; background: #2a1c55; margin: 8px 0 16px; i { display: block; height: 100%; background: #4fd2c2; } }
.pitch { display: grid; grid-template-columns: 1fr auto; font-weight: 650; }
.pitch output { font-variant-numeric: tabular-nums; }
.slide { grid-column: 1 / -1; padding: 6px 17px; box-sizing: border-box; }
.nudge { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 10px; .btn { color: #fff; border-color: #fff; background: none; } }
</style>
