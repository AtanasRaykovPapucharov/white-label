<template>
  <div class="steps">
    <div class="tools">
      <div class="pats" role="group" :aria-label="t('studio.tabs.steps')">
        <button v-for="(p, i) in PATTERNS" :key="p" type="button" class="pat display" :aria-label="t('studio.pattern', { n: p })" :aria-pressed="studio.pattern === i" :class="{ blank: isEmptyPattern(studio.song.patterns[i]) }" @click="studio.pattern = i">{{ p }}</button>
      </div>
      <button type="button" class="chip">{{ t('studio.copyTo') }}<q-icon name="expand_more" size="20px" />
        <q-menu><q-list><q-item v-for="(p, i) in PATTERNS" v-show="i !== studio.pattern" :key="p" v-close-popup clickable @click="studio.copyPattern(i)"><q-item-section>{{ t('studio.pattern', { n: p }) }}</q-item-section></q-item></q-list></q-menu>
      </button>
      <button type="button" class="chip" @click="studio.clearPattern()">{{ t('studio.clear') }}</button>
    </div>

    <!-- every track at once: desktop -->
    <div v-if="wide" class="overview" @pointerdown="paintStart" @pointermove="paintMove" @click="virtualClick">
      <div v-for="tr in TRACKS" :key="tr.id" class="lane" :class="{ on: studio.track === tr.id, quiet: !audible(tr.id) }" :style="{ '--c': tr.color }">
        <button type="button" class="lane-name" :aria-pressed="studio.track === tr.id" @click="studio.track = tr.id">{{ t('studio.short.' + tr.id) }}</button>
        <button type="button" class="ms" :aria-label="`${t('studio.mute')}: ${t('studio.tracks.' + tr.id)}`" :aria-pressed="studio.song.tracks[tr.id].mute" @click="studio.setTrack(tr.id, { mute: !studio.song.tracks[tr.id].mute })"><q-icon :name="studio.song.tracks[tr.id].mute ? 'volume_off' : 'volume_up'" size="20px" /></button>
        <div class="cells">
          <template v-if="tr.type === 'drum'">
            <button v-for="(v, i) in studio.steps[tr.id]" :key="i" type="button" class="cell" :class="['h' + v, { now: step === i, q: i % 8 < 4 }]" :data-track="tr.id" :data-step="i" :aria-label="t('studio.step', { track: t('studio.tracks.' + tr.id), n: i + 1 })" :aria-pressed="v > 0" @keydown.enter.space.prevent="tapDrum(tr.id, i)" />
          </template>
          <button v-for="(v, i) in tr.type === 'note' ? studio.steps[tr.id] : []" :key="'n' + i" type="button" tabindex="-1" class="cell mini" :class="{ now: step === i, q: i % 8 < 4 }" :aria-label="t('studio.tracks.' + tr.id)" @click="studio.track = tr.id"><i v-if="v >= 0" :style="{ bottom: 8 + v * 8 + '%' }" /></button>
        </div>
      </div>
    </div>

    <!-- one track at a time: phone -->
    <div v-else class="chips" role="tablist" :aria-label="t('studio.title')">
      <button v-for="tr in TRACKS" :key="tr.id" :ref="(el) => (chipEls[tr.id] = el)" type="button" role="tab" class="trk" :class="{ quiet: !audible(tr.id) }" :aria-selected="studio.track === tr.id" :style="{ '--c': tr.color }" @click="studio.track = tr.id">
        {{ t('studio.short.' + tr.id) }}
        <span class="dotline" aria-hidden="true"><i v-for="(v, i) in studio.steps[tr.id]" :key="i" :class="{ on: tr.type === 'drum' ? v > 0 : v >= 0 }" /></span>
      </button>
    </div>

    <div class="editor" :style="{ '--c': cur.color }">
      <div class="main">
        <div v-if="cur.type === 'drum'" class="toolrow">
          <span class="sr">{{ t('studio.tools.label') }}</span>
          <button v-for="k in ['hit', 'accent', 'ghost', 'roll']" :key="k" type="button" class="tool" :aria-pressed="tool === HIT[k]" @click="tool = HIT[k]"><i :class="'h' + HIT[k]" />{{ t('studio.tools.' + k) }}</button>
        </div>
        <div v-if="!wide && cur.type === 'drum'" class="pads" @pointerdown="paintStart" @pointermove="paintMove" @click="virtualClick">
          <button v-for="(v, i) in studio.steps[cur.id]" :key="i" type="button" class="cell pad" :class="['h' + v, { now: step === i, q: i % 8 < 4 }]" :data-track="cur.id" :data-step="i" :aria-label="t('studio.step', { track: t('studio.tracks.' + cur.id), n: i + 1 })" :aria-pressed="v > 0" @keydown.enter.space.prevent="tapDrum(cur.id, i)">{{ i % 4 === 0 ? i / 4 + 1 : '' }}</button>
        </div>

        <template v-if="cur.type === 'note'">
          <div v-if="!wide" class="halves seg">
            <button v-for="h in 2" :key="h" type="button" :aria-pressed="half === h - 1" @click="half = h - 1">{{ t('studio.half', { a: h * 8 - 7, b: h * 8 }) }}</button>
          </div>
          <div class="roll" :class="{ wide }" @pointerdown="paintStart" @pointermove="paintMove" @click="virtualClick">
            <div v-for="r in rows" :key="r.n" class="roll-row" :class="{ root: r.root }">
              <button type="button" class="key" tabindex="-1" @click="preview(studio.song, cur.id, r.n, false)">{{ r.name }}</button>
              <button v-for="i in cols" :key="i" type="button" class="cell note" :class="{ set: studio.steps[cur.id][i] === r.n, now: step === i, q: i % 8 < 4 }" :data-track="cur.id" :data-step="i" :data-note="r.n" :aria-label="t('studio.noteStep', { note: r.name, n: i + 1 })" :aria-pressed="studio.steps[cur.id][i] === r.n" @keydown.enter.space.prevent="tapNote(i, r.n)" />
            </div>
          </div>
        </template>
        <div class="tools under">
          <button type="button" class="chip" @click="studio.surprise()"><q-icon name="casino" size="20px" />{{ t('studio.random') }}</button>
          <button type="button" class="chip" @click="studio.clearTrack()">{{ t('studio.clearTrack') }}</button>
        </div>
      </div>

      <div class="params">
        <h2>{{ t('studio.tracks.' + cur.id) }}</h2>
        <div v-if="cur.sounds" class="seg fill" role="group" :aria-label="t('studio.knobs.sound')">
          <button v-for="s in cur.sounds" :key="s" type="button" :aria-pressed="mix.sound === s" @click="setSound(s)">{{ t('studio.sounds.' + s) }}</button>
        </div>
        <div v-else class="seg fill" role="group" :aria-label="t('studio.knobs.kit')">
          <button v-for="k in KITS" :key="k" type="button" :aria-pressed="studio.song.kit === k" @click="studio.set({ kit: k })">{{ t('studio.kits.' + k) }}</button>
        </div>
        <div class="knobs">
          <KnobRow v-for="k in knobs" :key="cur.id + k.id" :label="t('studio.knobs.' + k.id)" :value="mix[k.id]" :min="k.min ?? 0" :max="k.max ?? 1" :step="k.step ?? 0.01" :plain="!!k.plain" :color="cur.color" @set="studio.setTrack(cur.id, { [k.id]: $event }, cur.id + k.id)" @end="studio.endStroke()" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useQuasar } from 'quasar'
import { useStudio } from '@/stores/studio'
import { HIT, KITS, PATTERNS, ROWS, SCALES, TRACK, TRACKS, isEmptyPattern, midiOf, noteName } from '@/studio/model'
import { preview } from '@/studio/engine'
import KnobRow from './KnobRow.vue'

defineProps({ step: { type: Number, default: -1 } })
const { t } = useI18n()
const $q = useQuasar()
const studio = useStudio()
const wide = computed(() => $q.screen.width >= 900)
const tool = ref(HIT.hit)
const half = ref(0)
const chipEls = reactive({})

const cur = computed(() => TRACK[studio.track])
const mix = computed(() => studio.song.tracks[studio.track])
const audible = (id) => {
  const all = studio.song.tracks
  return TRACKS.some((x) => all[x.id].solo) ? all[id].solo : !all[id].mute
}
const cols = computed(() => (wide.value ? 16 : 8) === 16 ? [...Array(16).keys()] : [...Array(8).keys()].map((i) => i + half.value * 8))
const rows = computed(() =>
  Array.from({ length: ROWS }, (_, i) => ROWS - 1 - i).map((n) => ({ n, name: noteName(midiOf(studio.song, studio.track, n)), root: n % SCALES[studio.song.scale].length === 0 })),
)
const knobs = computed(() => {
  const all = [{ id: 'vol' }, { id: 'cut' }]
  if (['bass', 'stab', 'lead'].includes(cur.value.id)) all.push({ id: 'res' })
  if (cur.value.type === 'note') all.push({ id: 'gate', min: 0.2, max: cur.value.id === 'pad' ? 16 : 8, step: 0.1, plain: true }, { id: 'oct', min: -2, max: 2, step: 1, plain: true })
  return [...all, { id: 'echo' }, { id: 'space' }]
})
function setSound(s) {
  studio.setTrack(cur.value.id, { sound: s })
  preview(studio.song, cur.value.id, 0, false)
}

/* ---------- placing steps: a tap toggles, a drag paints ---------- */
let brush = null
const spot = (el) => {
  const d = el?.closest?.('[data-step]')?.dataset
  return d ? { track: d.track, step: +d.step, note: d.note === undefined ? null : +d.note } : null
}
function put(s, value) {
  if (studio.track !== s.track) studio.track = s.track
  studio.setStep(s.step, value, brush?.id ?? null)
  if (TRACK[s.track].type === 'drum') value && preview(studio.song, s.track, value, true)
  else if (value >= 0) preview(studio.song, s.track, value, false)
}
function paintStart(e) {
  const s = spot(e.target)
  if (!s || e.button > 0) return
  const now = studio.steps[s.track][s.step]
  const drum = TRACK[s.track].type === 'drum'
  brush = { id: 'p' + e.timeStamp, track: s.track, drum, erase: drum ? now === tool.value : now === s.note, at: `${s.step}/${s.note}` }
  put(s, brush.erase ? (drum ? 0 : -1) : drum ? tool.value : s.note)
}
function paintMove(e) {
  if (!brush) return
  const s = spot(document.elementFromPoint(e.clientX, e.clientY))
  if (!s || s.track !== brush.track || `${s.step}/${s.note}` === brush.at) return
  brush.at = `${s.step}/${s.note}`
  const v = brush.erase ? (brush.drum ? 0 : -1) : brush.drum ? tool.value : s.note
  if (brush.erase && !brush.drum && studio.steps[s.track][s.step] !== s.note) return
  if (studio.steps[s.track][s.step] !== v) put(s, v)
}
/* On a phone the finger that starts a scroll touches a pad first. When the browser
   takes the gesture over for scrolling, that touch must not change the pattern. */
function dropStroke() {
  if (brush) {
    studio.undo()
    studio.future.pop()
  }
  lift()
}
/** A click with no pointer behind it: screen readers and switch controls. */
function virtualClick(e) {
  const s = spot(e.target)
  if (e.detail !== 0 || !s) return
  if (s.note === null) tapDrum(s.track, s.step)
  else tapNote(s.step, s.note)
}
const lift = () => {
  brush = null
  studio.endStroke()
}
const tapDrum = (track, step) => put({ track, step }, studio.steps[track][step] === tool.value ? 0 : tool.value)
const tapNote = (step, n) => put({ track: studio.track, step }, studio.steps[studio.track][step] === n ? -1 : n)

const reveal = () => chipEls[studio.track]?.scrollIntoView({ block: 'nearest', inline: 'center' })
watch(() => studio.track, reveal, { flush: 'post' })
onMounted(() => {
  window.addEventListener('pointerup', lift)
  window.addEventListener('pointercancel', dropStroke)
})
onBeforeUnmount(() => {
  window.removeEventListener('pointerup', lift)
  window.removeEventListener('pointercancel', dropStroke)
})
</script>

<style lang="scss" scoped>
.tools { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.under { margin-top: 12px; }
.pats { display: flex; gap: 6px; margin-right: auto; }
.pat { width: 50px; height: 50px; border-radius: 50%; border: 0; background: #fff; color: #1a1038; font-size: 1.2rem; cursor: pointer; }
.pat.blank { background: transparent; color: #fff; box-shadow: inset 0 0 0 2px #7a68b4; }
.pat[aria-pressed='true'] { background: #ff9b21; color: #1a1038; box-shadow: none; }
.chip { display: inline-flex; align-items: center; gap: 6px; min-height: 44px; padding: 0 14px; border: 2px solid #7a68b4; border-radius: 4px; background: none; color: #fff; font-weight: 650; cursor: pointer; }
.chip:hover { background: #45327f; }

.cell { border: 0; padding: 0; border-radius: 3px; background: #35246a; cursor: pointer; position: relative; }
.cell.q { background: #45327f; }
.cell.h1, .cell.set { background: var(--c); }
.cell.h2 { background: var(--c); box-shadow: inset 0 0 0 4px #fff; }
.cell.h3 { background: linear-gradient(to top, var(--c) 34%, #35246a 34%); }
.cell.h4 { background: linear-gradient(90deg, var(--c) 44%, #1a1038 44% 56%, var(--c) 56%); }
.cell.now::after { content: ''; position: absolute; inset: 0; border-radius: 3px; background: #fff; opacity: 0.3; pointer-events: none; }
.cell:focus-visible { z-index: 2; }

/* desktop overview */
.overview { margin-top: 16px; display: grid; gap: 4px; touch-action: none; user-select: none; }
.lane { display: grid; grid-template-columns: 112px 34px 1fr; gap: 6px; align-items: center; }
.lane-name { height: 32px; border: 0; border-left: 8px solid var(--c); background: none; color: #fff; text-align: left; padding: 0 8px; font-weight: 650; cursor: pointer; white-space: nowrap; }
.lane.on .lane-name { background: var(--c); color: #1a1038; }
.ms { width: 34px; height: 32px; border: 0; background: none; color: #c9bff0; cursor: pointer; &[aria-pressed='true'] { color: #ff6f9f; } }
.quiet .cells, .trk.quiet { opacity: 0.4; }
.cells { display: grid; grid-template-columns: repeat(16, 1fr); gap: 4px; }
.lane .cell { height: 32px; }
.mini i { position: absolute; left: 3px; right: 3px; height: 5px; background: var(--c); }

/* phone track picker */
.chips { display: flex; gap: 6px; overflow-x: auto; margin: 14px -16px 0; padding: 0 16px 8px; overscroll-behavior-x: contain; }
.trk { flex: none; min-height: 54px; padding: 6px 12px 8px; border: 0; border-bottom: 5px solid var(--c); background: #281a52; color: #fff; font-weight: 700; cursor: pointer; text-align: left; }
.trk[aria-selected='true'] { background: var(--c); color: #1a1038; }
.dotline { display: flex; gap: 1px; margin-top: 4px; i { width: 3px; height: 6px; background: currentColor; opacity: 0.22; } .on { opacity: 1; } }

.editor { margin-top: 16px; display: grid; gap: 22px; }
.toolrow { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin-bottom: 12px; }
.tool { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 5px; min-height: 54px; border: 2px solid #45327f; border-radius: 4px; background: none; color: #fff; font-weight: 650; cursor: pointer; font-size: 0.9375rem; line-height: 1.1; padding: 4px; }
.tool i { width: 24px; height: 14px; }
.tool .h1 { background: var(--c); } .tool .h2 { background: var(--c); box-shadow: inset 0 0 0 3px #fff; } .tool .h3 { background: linear-gradient(to top, var(--c) 34%, #45327f 34%); } .tool .h4 { background: linear-gradient(90deg, var(--c) 42%, transparent 42% 58%, var(--c) 58%); }
.tool[aria-pressed='true'] { background: #fff; color: #1a1038; border-color: #fff; }
.pads { display: grid; grid-template-columns: repeat(8, 1fr); gap: 6px; touch-action: pan-y; user-select: none; }
.pad { height: 68px; color: #fff; font-weight: 700; text-align: left; vertical-align: top; padding: 4px 6px; display: flex; align-items: flex-start; }
.pad.h1, .pad.h2, .pad.h4 { color: #1a1038; }

.halves { display: flex; margin-bottom: 10px; border-color: #7a68b4; background: none; color: #fff; button { flex: 1; } button + button { border-color: #7a68b4; } button[aria-pressed='true'] { background: #fff; color: #1a1038; } }
.roll { display: grid; gap: 3px; touch-action: pan-y; user-select: none; }
.roll-row { display: grid; grid-template-columns: 44px repeat(8, 1fr); gap: 3px; }
.roll.wide .roll-row { grid-template-columns: 48px repeat(16, 1fr); column-gap: 4px; }
.key { border: 0; background: none; color: #c9bff0; font-weight: 600; text-align: left; padding: 0; cursor: pointer; font-size: 0.9375rem; }
.root .key { color: #fff; font-weight: 800; }
.note { height: 34px; }
.root .note:not(.set) { background: #3e2c78; &.q { background: #513c92; } }
.wide .note { height: 26px; }

.params h2 { font: 800 1.35rem var(--ui); margin-bottom: 12px; }
.fill { display: flex; border-color: #7a68b4; background: none; color: #fff; button { flex: 1; min-height: 46px; padding: 4px 6px; } button + button { border-color: #7a68b4; } button[aria-pressed='true'] { background: var(--c) !important; color: #1a1038 !important; } }
.knobs { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 12px 22px; margin-top: 18px; }
@media (min-width: 900px) {
  .editor { grid-template-columns: minmax(0, 1fr) 280px; gap: 32px; margin-top: 22px; }
  .knobs { grid-template-columns: 1fr; gap: 6px; }
  .toolrow { max-width: 520px; }
}
</style>
