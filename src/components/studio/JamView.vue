<template>
  <div class="jam">
    <div class="left">
      <div class="head">
        <button type="button" class="new" @click="$emit('make')"><q-icon name="auto_awesome" size="26px" /><span>{{ t('studio.jam.make') }}</span></button>
        <span class="mood"><b>{{ t('studio.presets.' + studio.song.genre) }}</b>{{ studio.song.bpm }} BPM</span>
      </div>

      <ul class="parts">
        <li v-for="p in partsOf(studio.song)" :key="p.id" :class="{ off: !studio.partOn(p) }" :style="{ '--c': p.color }">
          <button type="button" class="tog" :aria-pressed="studio.partOn(p)" @click="tap(p)">
            <b>{{ t('studio.parts.' + p.id) }}</b>
            <PartLane :part="p" :pattern="studio.steps" :now="player.here" />
          </button>
          <button type="button" class="snd" :aria-label="`${sound(p)}: ${t('studio.jam.nextSound')}, ${t('studio.parts.' + p.id)}`" @click="studio.nextSound(p)">{{ sound(p) }}</button>
          <button type="button" class="dice" :aria-label="`${t('studio.jam.idea')}: ${t('studio.parts.' + p.id)}`" @click="idea(p)"><q-icon name="casino" size="28px" :class="{ roll: rolled === p.id }" /></button>
        </li>
      </ul>
    </div>

    <div class="right">
      <div class="live">
        <PatternDots :heard="player.heard.value" @pick="pick" />
        <button type="button" class="rec" :class="{ on: player.take.value }" :aria-pressed="!!player.take.value" @click="player.take.value ? player.finish() : player.record()">
          <i /><span>{{ player.take.value ? t('studio.jam.recording', { n: player.take.value.length }) : t($q.screen.width < 900 ? 'studio.jam.recordShort' : 'studio.jam.record') }}</span>
        </button>
      </div>
      <div class="fx" role="group" :aria-label="t('studio.jam.effects')">
        <button v-for="f in ['stutter', 'echo', 'drop']" :key="f" type="button" :class="{ held: held === f }" @pointerdown="press(f, $event)" @pointerup="release" @pointercancel="release" @keydown.space.prevent="press(f)" @keyup.space="release" @blur="release" @contextmenu.prevent>{{ t('studio.jam.' + f) }}</button>
      </div>
      <label class="sweep"><span>{{ t('studio.knobs.sweep') }}</span>
        <q-slider class="tint" :style="{ '--tint': '#ff9b21' }" :model-value="player.sweep.value" :min="-1" :max="1" :step="0.01" track-size="10px" thumb-size="34px" :aria-label="t('studio.knobs.sweep')" @update:model-value="player.setFilter" @change="player.setFilter(0)" />
      </label>
      <button type="button" class="voice" @click="$emit('sample')"><q-icon name="mic" size="26px" /><span><b>{{ t(studio.song.sample ? 'studio.smp.change' : 'studio.smp.add') }}</b>{{ t('studio.smp.short') }}</span></button>
      <p class="hint">{{ t('studio.jam.hint') }}</p>
    </div>
  </div>
</template>

<script setup>
import { onBeforeUnmount, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useStudio } from '@/stores/studio'
import { partsOf } from '@/studio/model'
import { audio, setFx } from '@/studio/engine'
import { buzz } from '@/services/touch'
import PartLane from './PartLane.vue'
import PatternDots from './PatternDots.vue'

const props = defineProps({ player: { type: Object, required: true } })
defineEmits(['make', 'sample'])
const { t } = useI18n()
const studio = useStudio()
const held = ref(null)
const rolled = ref(null)

const sound = (p) => (p.id === 'beat' ? t('studio.kits.' + studio.song.kit) : t('studio.sounds.' + studio.song.tracks[p.id].sound))
// while the whole track plays, the lanes follow it – so a new idea lands on what is heard
watch(() => props.player.mode.value === 'song' && props.player.heard.value, (p) => {
  if (typeof p === 'number' && p >= 0) studio.pattern = p
})
// everything here is meant to be heard: the first touch also starts the loop
function hear() {
  if (!props.player.playing.value) props.player.loop()
}
function tap(p) {
  buzz()
  studio.togglePart(p)
  hear()
}
function idea(p) {
  buzz()
  studio.newIdea(p)
  rolled.value = null
  requestAnimationFrame(() => (rolled.value = p.id))
  hear()
}
function pick(i) {
  buzz()
  studio.pattern = i
  props.player.loop()
}
function press(f, e) {
  if (e && e.button > 0) return
  e?.target.setPointerCapture?.(e.pointerId)
  audio()
  hear()
  buzz()
  if (held.value) setFx(held.value, false)
  held.value = f
  setFx(f, true)
}
function release() {
  if (held.value) setFx(held.value, false)
  held.value = null
}
onBeforeUnmount(release)
</script>

<style lang="scss" scoped>
.jam { display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; }
.head { display: flex; align-items: center; gap: 14px; margin-bottom: 10px; }
.new { display: inline-flex; align-items: center; gap: 10px; min-height: 54px; padding: 8px 18px; border: 0; border-radius: 4px; background: #ff4f8b; color: #1a1038; font-weight: 750; font-size: 1.0625rem; line-height: 1.15; cursor: pointer; text-align: left; }
.new:active { transform: translateY(2px); }
.mood { line-height: 1.25; color: #c9bff0; b { display: block; color: #fff; } }
.parts { list-style: none; margin: 0; padding: 0; display: grid; gap: 5px; }
.parts li { display: grid; grid-template-columns: minmax(0, 1fr) 84px 54px; gap: 3px; color: #1a1038; button { border: 0; background: var(--c); color: inherit; cursor: pointer; min-height: 60px; } }
.tog { padding: 5px 10px 6px; text-align: left; border-radius: 4px 0 0 4px; b { display: block; font-weight: 750; line-height: 1.2; margin-bottom: 2px; } }
.snd { font-weight: 650; line-height: 1.1; padding: 4px; }
.dice { border-radius: 0 4px 4px 0; display: grid; place-items: center; }
.parts button:active { filter: brightness(1.2); }
.off { button { background: #281a52 !important; color: #a794dc !important; } .lane { opacity: 0.45; filter: invert(1) brightness(1.6); } .tog b { text-decoration: line-through; text-decoration-thickness: 2px; } }
.roll { animation: roll 0.35s ease-out; }
@keyframes roll { from { transform: rotate(-200deg) scale(0.6); } }
.live { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; }
.rec { flex: 1; min-width: 132px; display: inline-flex; align-items: center; justify-content: center; gap: 10px; min-height: 52px; padding: 6px 12px; border: 2px solid #ff6f9f; border-radius: 4px; background: none; color: #fff; font-weight: 700; line-height: 1.1; cursor: pointer; i { width: 16px; height: 16px; border-radius: 50%; background: #ff4f8b; flex: none; } }
.rec.on { background: #ff4f8b; border-color: #ff4f8b; color: #1a1038; i { background: #1a1038; border-radius: 2px; } }
.fx { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin-top: 12px; button { min-height: 62px; border: 2px solid #7a68b4; border-radius: 4px; background: #281a52; color: #fff; font-weight: 700; cursor: pointer; touch-action: none; user-select: none; -webkit-touch-callout: none; line-height: 1.15; padding: 4px; } .held { background: #ffe05e; border-color: #ffe05e; color: #1a1038; } }
.sweep { display: grid; grid-template-columns: auto 1fr; align-items: center; gap: 22px; margin-top: 10px; font-weight: 700; min-height: 48px; .q-slider { padding-right: 17px; box-sizing: border-box; } }
.voice { display: flex; align-items: center; gap: 14px; width: 100%; margin-top: 12px; padding: 10px 14px; border: 0; border-radius: 4px; background: #fff; color: #1a1038; text-align: left; line-height: 1.3; cursor: pointer; b { display: block; } }
.hint { color: #c9bff0; line-height: 1.45; margin-top: 8px; }
@media (max-width: 899px) {
  .jam { gap: 10px; }
  .head { margin-bottom: 8px; }
  .new { min-height: 48px; }
  .parts { gap: 4px; }
  .parts li { grid-template-columns: minmax(0, 1fr) 76px 48px; button { min-height: 48px; } }
  .snd { font-size: 0.9375rem; padding: 2px !important; }
  .tog { display: grid; grid-template-columns: 74px 1fr; align-items: center; gap: 6px; padding: 5px 8px; b { margin: 0; } }
  .live { flex-wrap: nowrap; }
  .rec { min-width: 0; min-height: 50px; }
  .fx { margin-top: 8px; button { min-height: 52px; } }
}
@media (max-width: 359px) {
  .parts li { grid-template-columns: minmax(0, 1fr) 68px 44px; }
  .tog { grid-template-columns: 66px 1fr; padding-inline: 5px; b { font-size: 0.9375rem; } }
  .rec { padding-inline: 4px; gap: 6px; font-size: 0.9375rem; }
  .live { gap: 6px; }
  .fx button { font-size: 0.9375rem; }
}
@media (min-width: 900px) {
  .jam { grid-template-columns: minmax(0, 1.5fr) minmax(320px, 1fr); gap: 48px; align-items: start; }
  .parts li { grid-template-columns: minmax(0, 1fr) 120px 64px; }
  .right { padding-top: 64px; }
  .sweep { display: none; } // the transport has it
}
</style>
