<template>
  <div class="deck" :class="{ b: side === 'b' }">
    <!-- the grooves are for scratching only … -->
    <div ref="disc" class="disc" @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up">
      <div class="flip">
        <div v-for="s in ['a', 'b']" :key="s" class="face" :class="s">
          <svg viewBox="0 0 600 600" :style="{ transform: `rotate(${angle}deg)` }" aria-hidden="true">
            <circle cx="300" cy="300" r="298" fill="#1a1038" />
            <circle v-for="r in 13" :key="r" cx="300" cy="300" :r="126 + r * 12.6" fill="none" stroke="#3a2170" :stroke-width="r % 4 ? 1.6 : 4" />
            <path v-for="k in [20, 200]" :key="k" :transform="`rotate(${k} 300 300)`" d="M300 300L282 6A296 296 0 0 1 350 8Z" fill="#fff" opacity=".07" />
            <circle cx="300" cy="300" r="118" fill="#fff" />
            <path :d="s === 'a' ? 'M300 182a118 118 0 0 1 0 236z' : 'M300 182a118 118 0 0 0 0 236z'" :fill="s === 'a' ? '#ff9b21' : '#9cc4ff'" />
            <text :x="s === 'a' ? 244 : 356" y="322" text-anchor="middle" font-size="64" fill="#1a1038" class="display">{{ s === 'a' ? (locale === 'bg' ? 'А' : 'A') : (locale === 'bg' ? 'Б' : 'B') }}</text>
            <path :transform="`translate(${s === 'a' ? 358 : 242} 300)`" :d="playing ? 'M-20-20H20V20H-20z' : 'M-16-24L26 0L-16 24z'" fill="#1a1038" />
            <circle cx="300" cy="300" r="10" fill="#1a1038" />
          </svg>
        </div>
      </div>
    </div>
    <!-- … and the label in the middle starts and stops the music -->
    <button type="button" class="label" :aria-label="`${t(`home.${side}.side`)}: ${playing ? t('common.stop') : t('common.play')}`" @click="toggle" />
  </div>
</template>

<script setup>
import { onBeforeUnmount, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { audio, onChange, play, scratch, stopFor } from '@/studio/engine'
import { PRESETS } from '@/studio/presets'

const props = defineProps({ side: { type: String, default: 'a' } })
const { t, locale } = useI18n()
const disc = ref(null)
const angle = ref(0)
const playing = ref(false)
let raf = 0
let last = 0
let grab = null
const off = onChange((s) => {
  playing.value = s.owner === 'cover'
  cancelAnimationFrame(raf)
  if (playing.value) raf = requestAnimationFrame(((last = performance.now()), frame))
})

function frame(now) {
  const dt = Math.min(60, now - last)
  last = now
  if (playing.value && !grab) angle.value += dt * 0.2 // 33⅓ turns a minute
  if (playing.value) raf = requestAnimationFrame(frame)
}
function toggle() {
  if (playing.value) stopFor('cover', 0.4)
  else play(props.side === 'a' ? PRESETS.acid() : PRESETS.triphop(), { owner: 'cover', level: 0.8 })
}
const angleOf = (e) => {
  const r = disc.value.getBoundingClientRect()
  return (Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180) / Math.PI
}
function down(e) {
  if (e.button > 0) return
  audio()
  grab = { a: angleOf(e), t: e.timeStamp }
  disc.value.setPointerCapture(e.pointerId)
}
function move(e) {
  if (!grab) return
  const a = angleOf(e)
  const d = ((a - grab.a + 540) % 360) - 180
  const dt = Math.max(8, e.timeStamp - grab.t)
  angle.value += d
  grab = { a, t: e.timeStamp }
  scratch(d / dt / 0.55)
}
function up() {
  grab = null
}
onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  off()
  stopFor('cover', 0.4)
})
</script>

<style lang="scss" scoped>
.deck { position: relative; perspective: 1800px; }
.disc { width: 100%; aspect-ratio: 1; border-radius: 50%; cursor: grab; touch-action: none; user-select: none; }
.disc:active { cursor: grabbing; }
.flip { position: relative; width: 100%; height: 100%; transform-style: preserve-3d; transition: transform 0.7s cubic-bezier(0.5, 0, 0.2, 1); }
.b .flip { transform: rotateY(180deg); }
.face { position: absolute; inset: 0; backface-visibility: hidden; }
.face.b { transform: rotateY(180deg); }
svg { display: block; width: 100%; height: 100%; }
/* as wide as the printed label: 118 of 300 */
.label { position: absolute; inset: 30.33%; padding: 0; border: 0; border-radius: 50%; background: none; cursor: pointer; touch-action: manipulation; }
.label:active { background: rgb(26 16 56 / 0.12); }
@media (hover: hover) { .label:hover { box-shadow: 0 0 0 5px #ff4f8b; } }
</style>
