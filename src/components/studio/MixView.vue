<template>
  <div class="mix">
    <div class="channels">
      <div v-for="tr in TRACKS" :key="tr.id" class="chan" :style="{ '--c': tr.color }">
        <b>{{ t('studio.short.' + tr.id) }}</b>
        <q-slider :model-value="studio.song.tracks[tr.id].vol" :min="0" :max="1" :step="0.01"  class="tint" :style="{ '--tint': tr.color }" track-size="8px" thumb-size="26px" :aria-label="`${t('studio.knobs.vol')}: ${t('studio.tracks.' + tr.id)}`" @update:model-value="studio.setTrack(tr.id, { vol: $event }, 'v' + tr.id)" @change="studio.endStroke()" />
        <button type="button" class="t" :aria-label="`${t('studio.mute')}: ${t('studio.tracks.' + tr.id)}`" :aria-pressed="studio.song.tracks[tr.id].mute" @click="studio.setTrack(tr.id, { mute: !studio.song.tracks[tr.id].mute })"><q-icon name="volume_off" size="22px" /></button>
        <button type="button" class="t s" :aria-label="`${t('studio.solo')}: ${t('studio.tracks.' + tr.id)}`" :aria-pressed="studio.song.tracks[tr.id].solo" @click="studio.setTrack(tr.id, { solo: !studio.song.tracks[tr.id].solo })"><q-icon name="headphones" size="22px" /></button>
      </div>
    </div>
    <div class="globals">
      <div>
        <KnobRow :label="t('studio.knobs.bpm')" :value="studio.song.bpm" :min="60" :max="190" :step="1" plain @set="studio.set({ bpm: $event }, 'bpm')" @end="studio.endStroke()" />
        <button type="button" class="beat" @pointerdown="beat" @click="$event.detail || beat()"><q-icon name="touch_app" size="24px" />{{ t('studio.tapTempo') }}</button>
      </div>
      <KnobRow :label="t('studio.knobs.sweep')" :value="sweep" :min="-1" :max="1" @set="$emit('sweep', $event)" @end="$emit('sweep', sweep)" />
      <KnobRow :label="t('studio.knobs.swing')" :value="studio.song.swing" :max="0.6" :hint="t('studio.swingHint')" @set="studio.set({ swing: $event }, 'swing')" @end="studio.endStroke()" />
      <KnobRow :label="t('studio.knobs.pump')" :value="studio.song.pump" :hint="t('studio.pumpHint')" @set="studio.set({ pump: $event }, 'pump')" @end="studio.endStroke()" />
      <div><span class="lb">{{ t('studio.knobs.kit') }}</span><div class="opts"><button v-for="k in KITS" :key="k" type="button" :aria-pressed="studio.song.kit === k" @click="studio.set({ kit: k })">{{ t('studio.kits.' + k) }}</button></div></div>
      <div><span class="lb">{{ t('studio.knobs.scale') }}</span><div class="opts"><button v-for="k in Object.keys(SCALES)" :key="k" type="button" :aria-pressed="studio.song.scale === k" @click="studio.set({ scale: k })">{{ t('studio.scales.' + k) }}</button></div></div>
      <div><span class="lb">{{ t('studio.knobs.key') }}</span><div class="opts keys"><button v-for="(k, i) in KEYS" :key="k" type="button" :aria-pressed="studio.song.key === i" @click="studio.set({ key: i })">{{ k }}</button></div></div>
    </div>
  </div>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import { useStudio } from '@/stores/studio'
import { KEYS, KITS, SCALES, TRACKS } from '@/studio/model'
import KnobRow from './KnobRow.vue'
defineProps({ sweep: { type: Number, default: 0 } })
defineEmits(['sweep'])
const { t } = useI18n()
const studio = useStudio()
/* Tap along to whatever is in your head: the average of the last few taps. */
let taps = []
function beat() {
  const at = performance.now()
  if (taps.length && at - taps.at(-1) > 2000) taps = []
  taps = [...taps, at].slice(-6)
  if (taps.length < 3) return
  let bpm = 60000 / ((taps.at(-1) - taps[0]) / (taps.length - 1))
  while (bpm < 60) bpm *= 2
  while (bpm > 190) bpm /= 2
  studio.set({ bpm: Math.round(bpm) }, 'bpm')
}
</script>

<style lang="scss" scoped>
.mix { display: grid; gap: 30px; }
.chan { display: grid; grid-template-columns: 88px 1fr 44px 44px; align-items: center; gap: 6px; min-height: 52px; border-bottom: 1px solid #45327f; b { font-weight: 650; line-height: 1.15; } }
.q-slider { padding: 0 14px; box-sizing: border-box; }
.t { width: 44px; height: 44px; border: 0; border-radius: 50%; background: none; color: #a794dc; cursor: pointer; &[aria-pressed='true'] { background: #ff6f9f; color: #1a1038; } }
.t.s[aria-pressed='true'] { background: #ffe05e; }
.globals { display: grid; gap: 18px; align-content: start; }
.beat { display: inline-flex; align-items: center; justify-content: center; gap: 8px; width: 100%; min-height: 54px; border: 2px solid #7a68b4; border-radius: 4px; background: #281a52; color: #fff; font-weight: 700; cursor: pointer; touch-action: manipulation; &:active { background: #ff9b21; color: #1a1038; } }
.lb { display: block; font-weight: 600; margin-bottom: 8px; }
.opts { display: flex; flex-wrap: wrap; gap: 6px; button { min-height: 44px; min-width: 46px; padding: 0 12px; border: 2px solid #7a68b4; border-radius: 4px; background: none; color: #fff; font-weight: 650; cursor: pointer; } [aria-pressed='true'] { background: #ff9b21; border-color: #ff9b21; color: #1a1038; } }
.keys { display: grid; grid-template-columns: repeat(6, 1fr); button { padding: 0; min-width: 0; } }
@media (max-width: 359px) { .chan { grid-template-columns: 76px 1fr 40px 40px; gap: 2px; } }
@media (min-width: 900px) { .mix { grid-template-columns: 1.3fr 1fr; gap: 56px; } }
</style>
