<template>
  <section v-if="tape.song" class="tape" :aria-label="t('crate.tape.title')">
    <div class="pic" :style="{ '--side': TINTS[coverOf(tape.song).tint] }"><SceneArt :id="coverOf(tape.song).art" pov="sunna" /></div>
    <div class="what">
      <b>{{ tape.song.title || t('studio.untitled') }}</b>
      <span aria-live="polite">{{ tape.failed ? t('studio.exportFailed') : tape.working ? t('studio.exporting') : `${clock(tape.at)} / ${clock(tape.length)}` }}</span>
      <input type="range" min="0" :max="tape.length || 1" step="0.1" :value="tape.at" :disabled="tape.working" :style="{ '--p': tape.length ? tape.at / tape.length : 0 }" :aria-label="t('crate.tape.seek')" @input="tape.seek(Number($event.target.value))" />
    </div>
    <div class="keys">
      <button type="button" class="icon-btn" :aria-label="t('crate.tape.prev')" @click="tape.step(-1)"><q-icon name="skip_previous" size="30px" /></button>
      <button type="button" class="icon-btn main" :disabled="tape.working" :aria-label="t(tape.playing ? 'common.stop' : 'common.play')" @click="tape.toggle()"><q-icon :name="tape.playing ? 'pause' : 'play_arrow'" size="34px" /></button>
      <button type="button" class="icon-btn" :aria-label="t('crate.tape.next')" @click="tape.step(1)"><q-icon name="skip_next" size="30px" /></button>
      <button type="button" class="icon-btn" :aria-label="t('common.close')" @click="tape.eject()"><q-icon name="close" size="24px" /></button>
    </div>
  </section>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import { useTape } from '@/stores/tape'
import { TINTS, coverOf } from '@/studio/cover'
import { clock } from '@/services/labels'
import SceneArt from '@/components/art/SceneArt.vue'
const { t } = useI18n()
const tape = useTape()
</script>

<style lang="scss" scoped>
.tape { position: fixed; z-index: 45; inset: auto 0 0; display: grid; grid-template-columns: 64px minmax(0, 1fr) auto; align-items: center; gap: 4px 14px; padding: 10px 32px; background: #1a1038; color: #fff; }
.pic { width: 64px; height: 64px; overflow: hidden; }
.what { line-height: 1.25; b { display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-size: 1.0625rem; } span { color: #c9bff0; font-variant-numeric: tabular-nums; } }
input { display: block; width: 100%; height: 24px; margin: 0; appearance: none; background: linear-gradient(90deg, #ff9b21 calc(var(--p) * 100%), #45327f 0) center / 100% 6px no-repeat; cursor: pointer; }
input::-webkit-slider-thumb { appearance: none; width: 12px; height: 22px; border-radius: 2px; background: #fff; }
input::-moz-range-thumb { width: 12px; height: 22px; border: 0; border-radius: 2px; background: #fff; }
.keys { display: flex; align-items: center; }
.main { background: #ff9b21; color: #1a1038; width: 54px; height: 54px; &:hover { background: #fff; } }
@media (max-width: 899px) { .tape { bottom: var(--nav-h); padding: 8px 14px; grid-template-columns: 52px minmax(0, 1fr); } .pic { width: 52px; height: 52px; } .keys { grid-column: 1 / -1; justify-content: space-between; } }
</style>
