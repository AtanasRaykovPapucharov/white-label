<template>
  <div class="play-view">
    <div class="bar">
      <button type="button" class="rec" :class="{ on: rec }" :aria-pressed="rec" @click="toggleRec"><i /><span>{{ rec ? t('studio.live.stopRec') : t('studio.live.rec', { n: PATTERNS[studio.pattern] }) }}</span></button>
      <button type="button" class="chip" :aria-pressed="click" @click="setClick"><q-icon name="timer" size="24px" /><span>{{ t('studio.live.click') }}</span></button>
      <button type="button" class="chip" @click="studio.clearTrack()"><q-icon name="backspace" size="22px" /><span>{{ t('studio.clearTrack') }}</span></button>
    </div>

    <div class="who" role="tablist" :aria-label="t('studio.live.instrument')">
      <button v-for="p in PARTS" :key="p.id" type="button" role="tab" :aria-selected="part.id === p.id" :style="{ '--c': p.color }" @click="choose(p)">{{ t('studio.parts.' + p.id) }}</button>
    </div>
    <div class="see" :style="{ background: part.color }"><PartLane :part="part" :pattern="studio.steps" :now="player.here" /></div>

    <div class="pads" :class="{ drums: part.id === 'beat', white: part.id === 'smp' }" :style="{ '--c': part.color }" @contextmenu.prevent>
      <template v-if="part.id === 'beat'">
        <button v-for="tr in DRUMS" :key="tr.id" type="button" class="pad" :class="{ down: down[tr.id] }" :style="{ '--c': tr.color }" @pointerdown="hitDrum(tr.id, $event)" @pointerup="lift(tr.id)" @pointercancel="lift(tr.id)" @click="$event.detail || hitDrum(tr.id)">{{ t('studio.short.' + tr.id) }}</button>
      </template>
      <button v-else-if="part.id === 'smp' && !studio.song.sample" type="button" class="tomic" @click="$emit('sample')"><q-icon name="mic" size="40px" />{{ t('studio.smp.add') }}</button>
      <template v-else>
        <button v-for="n in NOTE_PADS" :key="n" type="button" class="pad" :class="{ down: down[n], root: !slices && n % scaleSize === 0 }" @pointerdown="press(n, $event)" @pointerup="release(n)" @pointercancel="release(n)" @click="$event.detail || (press(n), release(n))">{{ name(n) }}</button>
      </template>
    </div>
    <p class="hint">{{ t(part.id === 'beat' ? 'studio.live.hintDrums' : 'studio.live.hintNotes') }}<span v-if="$q.platform.is.desktop">{{ ' ' + t('studio.live.keys') }}</span></p>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useStudio } from '@/stores/studio'
import { DRUMS, PARTS, PATTERNS, SCALES, STEPS, rowName } from '@/studio/model'
import { nearestStep, strike } from '@/studio/engine'
import { buzz } from '@/services/touch'
import PartLane from './PartLane.vue'

defineEmits(['sample'])
const props = defineProps({ player: { type: Object, required: true } })
const { t } = useI18n()
const studio = useStudio()
const NOTE_PADS = [5, 6, 7, 8, 9, 0, 1, 2, 3, 4] // low notes nearer the thumb
const rec = ref(false)
const click = ref(false)
const down = reactive({})
const part = computed(() => PARTS.find((p) => p.tracks.includes(studio.track)))
const scaleSize = computed(() => SCALES[studio.song.scale].length)
const slices = computed(() => part.value.id === 'smp' && studio.song.tracks.smp.sound === 'slice')
const name = (n) => rowName(studio.song, studio.track, n)

function choose(p) {
  studio.track = p.tracks[0]
}
function toggleRec() {
  rec.value = !rec.value
  if (rec.value) props.player.loop()
}
function setClick() {
  click.value = !click.value
  if (click.value) props.player.loop()
  props.player.setClick(click.value)
}

/* A press lands on the nearest step: playing a little early or late still sounds right. */
const spot = () => {
  if (!rec.value || !props.player.playing.value || props.player.mode.value !== 'pattern') return null
  const s = nearestStep()
  return s && s.pattern === studio.pattern ? s.step : null
}
function hitDrum(id, e) {
  e?.target.releasePointerCapture?.(e.pointerId)
  buzz()
  down[id] = true
  if (!e) setTimeout(() => lift(id), 120)
  studio.track = id
  strike(studio.song, id, 1, true)
  const at = spot()
  if (at !== null) studio.setStep(at, 1)
}
const starts = {}
function press(n, e) {
  if (e && e.button > 0) return
  buzz()
  down[n] = true
  strike(studio.song, studio.track, n, false)
  const at = spot()
  if (at === null) return
  starts[n] = { at, t: performance.now() }
  studio.placeNote(at, n)
}
function release(n) {
  down[n] = false
  const s = starts[n]
  delete starts[n]
  if (!s) return
  const long = Math.round((performance.now() - s.t) / (15000 / studio.song.bpm)) - 1
  if (long > 0) studio.holdNote(s.at, Math.min(STEPS - 1, s.at + long))
}
const lift = (id) => (down[id] = false)

/* ---------- the computer's keyboard ---------- */
const ROW = ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';']
const pressed = new Set()
const slot = (e) => { const i = ROW.indexOf(e.key.toLowerCase()); return i >= 0 ? i : ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon'].indexOf(e.code) }
function keyDown(e) {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input, textarea, .q-dialog, .q-menu')) return
  const i = slot(e)
  if (i < 0 || pressed.has(i)) return
  pressed.add(i)
  if (part.value.id !== 'beat') press(i)
  else if (DRUMS[i]) hitDrum(DRUMS[i].id)
}
function keyUp(e) {
  const i = slot(e)
  if (pressed.delete(i) && part.value.id !== 'beat') release(i)
}
onMounted(() => {
  window.addEventListener('keydown', keyDown)
  window.addEventListener('keyup', keyUp)
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', keyDown)
  window.removeEventListener('keyup', keyUp)
  props.player.setClick(false)
})
</script>

<style lang="scss" scoped>
.bar { display: flex; flex-wrap: wrap; gap: 8px; }
.rec { flex: 1 0 auto; display: inline-flex; align-items: center; justify-content: center; gap: 10px; min-height: 50px; padding: 6px 14px; border: 2px solid #ff6f9f; border-radius: 4px; background: none; color: #fff; font-weight: 700; cursor: pointer; i { width: 16px; height: 16px; border-radius: 50%; background: #ff4f8b; } }
.rec.on { background: #ff4f8b; border-color: #ff4f8b; color: #1a1038; i { background: #1a1038; border-radius: 2px; } }
.chip { display: inline-flex; align-items: center; gap: 6px; min-height: 50px; padding: 0 12px; border: 2px solid #7a68b4; border-radius: 4px; background: none; color: #fff; font-weight: 650; cursor: pointer; &[aria-pressed='true'] { background: #fff; color: #1a1038; border-color: #fff; } }
.who { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px; margin: 12px 0 0; button { min-height: 44px; border: 0; border-bottom: 5px solid var(--c); background: #281a52; color: #fff; font-weight: 700; cursor: pointer; } [aria-selected='true'] { background: var(--c); color: #1a1038; } }
.see { color: #1a1038; padding: 6px; margin: 4px 0 10px; }
.pads { display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; touch-action: none; user-select: none; }
.pads.drums { grid-template-columns: repeat(4, 1fr); }
.pad { min-height: 96px; border: 0; border-radius: 4px; background: color-mix(in srgb, var(--c) 34%, #1a1038); color: #fff; font-weight: 700; cursor: pointer; display: flex; align-items: flex-end; padding: 8px; line-height: 1.1; touch-action: none; -webkit-touch-callout: none; border-top: 6px solid var(--c); text-align: left; overflow-wrap: anywhere; }
.pad.root { background: color-mix(in srgb, var(--c) 58%, #1a1038); }
.white .pad { background: color-mix(in srgb, #fff 20%, #1a1038); &.root { background: color-mix(in srgb, #fff 34%, #1a1038); } }
.pads .pad.down { background: var(--c); color: #1a1038; }
.tomic { grid-column: 1 / -1; min-height: 170px; display: grid; place-content: center; justify-items: center; gap: 8px; border: 2px dashed #fff; border-radius: 4px; background: none; color: #fff; font-weight: 700; font-size: 1.125rem; cursor: pointer; }
.hint { margin-top: 12px; color: #c9bff0; line-height: 1.45; }
@media (max-width: 899px) { .bar { flex-wrap: nowrap; } .rec { flex: 1; } .chip span { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); } .who { grid-template-columns: repeat(4, 1fr); margin-top: 8px; button { min-height: 40px; padding: 0 2px; } } .see { margin-bottom: 6px; } .pad { min-height: 84px; } }
@media (min-width: 900px) { .who { grid-template-columns: repeat(7, 1fr); } .pads { grid-template-columns: repeat(5, 1fr); } .pads.drums { grid-template-columns: repeat(7, 1fr); } .pad { min-height: 130px; } }
</style>
