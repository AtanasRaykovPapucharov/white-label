<template>
  <div class="studio">
    <div class="wrap headline">
      <h1 class="sr">{{ t('studio.title') }}</h1>
      <input v-model="title" class="title display" maxlength="40" :placeholder="t('studio.untitled')" :aria-label="t('studio.name')" autocomplete="off" spellcheck="false" @change="rename" />
      <button class="icon-btn" type="button" :aria-label="t('studio.undo')" :disabled="!studio.past.length" @click="studio.undo()"><q-icon name="undo" /></button>
      <button class="icon-btn" type="button" :aria-label="t('studio.redo')" :class="{ spare: !studio.future.length }" :disabled="!studio.future.length" @click="studio.redo()"><q-icon name="redo" /></button>
      <button class="btn btn--small" type="button" @click="save">{{ t('studio.save') }}</button>
      <button class="icon-btn" type="button" :aria-label="t('studio.menu')"><q-icon name="more_vert" />
        <q-menu anchor="bottom right" self="top right" max-height="70vh">
          <q-list class="menu">
            <q-item v-close-popup clickable @click="making = true"><q-item-section avatar><q-icon name="auto_awesome" /></q-item-section><q-item-section>{{ t('studio.jam.make') }}</q-item-section></q-item>
            <q-item v-close-popup clickable @click="studio.openEmpty()"><q-item-section avatar><q-icon name="note_add" /></q-item-section><q-item-section>{{ t('studio.newTrack') }}</q-item-section></q-item>
            <q-item-label header>{{ t('studio.fromPreset') }}</q-item-label>
            <div class="presets"><button v-for="p in PRESET_IDS" :key="p" v-close-popup type="button" @click="studio.openPreset(p)">{{ t('studio.presets.' + p) }}</button></div>
            <template v-if="studio.library.length">
              <q-item-label header>{{ t('studio.library') }}</q-item-label>
              <q-item v-for="s in studio.library" :key="s.id" v-close-popup clickable @click="studio.open(s)"><q-item-section avatar><q-icon name="album" /></q-item-section><q-item-section>{{ s.title || t('studio.untitled') }}</q-item-section></q-item>
            </template>
            <q-separator />
            <q-item v-if="canShare" v-close-popup clickable @click="shareAudio"><q-item-section avatar><q-icon name="ios_share" /></q-item-section><q-item-section>{{ t('studio.shareAudio') }}</q-item-section></q-item>
            <q-item v-close-popup clickable @click="copyCode"><q-item-section avatar><q-icon name="link" /></q-item-section><q-item-section>{{ t('studio.shareCode') }}</q-item-section></q-item>
            <q-item v-close-popup clickable @click="exportWav"><q-item-section avatar><q-icon name="download" /></q-item-section><q-item-section>{{ t('studio.exportWav') }}</q-item-section></q-item>
            <q-item v-close-popup clickable @click="exportMidi"><q-item-section avatar><q-icon name="piano" /></q-item-section><q-item-section>{{ t('studio.exportMidi') }}</q-item-section></q-item>
            <q-item v-close-popup clickable @click="exportJson"><q-item-section avatar><q-icon name="save" /></q-item-section><q-item-section>{{ t('studio.exportJson') }}</q-item-section></q-item>
            <q-item v-close-popup clickable @click="file.click()"><q-item-section avatar><q-icon name="folder_open" /></q-item-section><q-item-section>{{ t('studio.importJson') }}</q-item-section></q-item>
            <q-item v-close-popup clickable @click="pasteCode"><q-item-section avatar><q-icon name="content_paste" /></q-item-section><q-item-section>{{ t('studio.pasteCode') }}</q-item-section></q-item>
          </q-list>
        </q-menu>
      </button>
      <input ref="file" type="file" accept=".json,application/json" hidden @change="importJson" />
    </div>

    <div class="machine">
      <div class="wrap">
        <div class="views" role="tablist" :aria-label="t('studio.title')">
          <button v-for="v in VIEWS" :key="v.id" type="button" role="tab" :class="'v-' + v.id" :aria-selected="view === v.id" @click="view = v.id"><q-icon :name="v.icon" size="24px" />{{ t('studio.tabs.' + v.id) }}</button>
        </div>

        <aside v-if="studio.lessonNow && view !== 'lessons'" class="lesson" aria-live="polite">
          <b>{{ t(`studio.lessons.${studio.lesson}.title`) }}</b>
          <ul><li v-for="(ok, i) in studio.lessonParts" :key="i" :class="{ ok }"><q-icon :name="ok ? 'check_circle' : 'radio_button_unchecked'" size="22px" />{{ t(`studio.lessons.${studio.lesson}.parts[${i}]`) }}</li></ul>
          <button type="button" class="link" @click="studio.leaveLesson()">{{ t('studio.lessonLeave') }}</button>
        </aside>

        <JamView v-if="view === 'jam'" :player="player" @make="making = true" @sample="sampling = true" />
        <PlayView v-else-if="view === 'play'" :player="player" @sample="sampling = true" />
        <StepsView v-else-if="view === 'steps'" :now="player.here" :heard="player.heard.value" @sample="sampling = true" />
        <ArrangeView v-else-if="view === 'arrange'" :bar="player.bar.value" @from="playFrom" />
        <MixView v-else-if="view === 'mix'" :sweep="player.sweep.value" @sweep="player.setFilter" />
        <LessonsView v-else @start="startLesson" />

        <button v-if="view === 'jam'" type="button" class="tasks" @click="view = 'lessons'"><q-icon name="school" size="26px" /><span><b>{{ t('studio.tabs.lessons') }}</b>{{ t('studio.jam.tasks') }}</span><b>{{ studio.lessonsDone }}/{{ LESSONS.length }}</b></button>
      </div>
    </div>

    <MakeDialog v-model="making" @go="make" @daily="daily" />
    <SampleDialog v-model="sampling" @used="hearSample" />

    <div class="transport">
      <button type="button" class="play" :aria-label="t(player.playing.value ? 'studio.stop' : 'studio.play')" @click="player.toggle()"><q-icon :name="player.playing.value ? 'stop' : 'play_arrow'" size="38px" /></button>
      <div class="seg modes">
        <button type="button" :aria-pressed="player.mode.value === 'pattern'" @click="player.setMode('pattern')">{{ t('studio.pattern', { n: PATTERNS[studio.pattern] }) }}</button>
        <button type="button" :aria-pressed="player.mode.value === 'song'" @click="player.setMode('song')">{{ t('studio.whole') }}</button>
      </div>
      <div class="bpm" role="group" :aria-label="t('studio.knobs.bpm')">
        <button type="button" class="icon-btn" aria-label="−" @click="tempo(-1)"><q-icon name="remove" /></button>
        <input :value="studio.song.bpm" type="number" inputmode="numeric" min="60" max="190" :aria-label="t('studio.knobs.bpm')" @change="setTempo" />
        <button type="button" class="icon-btn" aria-label="+" @click="tempo(1)"><q-icon name="add" /></button>
      </div>
      <label v-if="$q.screen.width >= 900" class="sweep"><span>{{ t('studio.knobs.sweep') }}</span>
        <q-slider :model-value="player.sweep.value" :min="-1" :max="1" :step="0.01" class="tint" :style="{ '--tint': '#1a1038' }" track-size="8px" thumb-size="28px" :aria-label="t('studio.knobs.sweep')" @update:model-value="player.setFilter" />
      </label>
      <canvas v-if="$q.screen.width >= 900" ref="scope" width="360" height="88" aria-hidden="true" />
    </div>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { copyToClipboard, exportFile, useQuasar } from 'quasar'
import { useRoute, useRouter } from 'vue-router'
import { useStudio } from '@/stores/studio'
import { read, write } from '@/services/storage'
import { LESSONS } from '@/studio/lessons'
import { PRESET_IDS } from '@/studio/presets'
import { PATTERNS, cleanSong, decodeSong, encodeSong } from '@/studio/model'
import { sampleFromText, sampleText } from '@/services/samples'
import { levels, renderWav } from '@/studio/engine'
import { usePlayer } from '@/components/studio/usePlayer'
import JamView from '@/components/studio/JamView.vue'
import PlayView from '@/components/studio/PlayView.vue'
import SampleDialog from '@/components/studio/SampleDialog.vue'
import MakeDialog from '@/components/studio/MakeDialog.vue'
import StepsView from '@/components/studio/StepsView.vue'
import ArrangeView from '@/components/studio/ArrangeView.vue'
import MixView from '@/components/studio/MixView.vue'
import LessonsView from '@/components/studio/LessonsView.vue'

const { t, locale } = useI18n()
const $q = useQuasar()
const studio = useStudio()
const player = usePlayer()
const VIEWS = [
  { id: 'jam', icon: 'widgets' },
  { id: 'play', icon: 'piano' },
  { id: 'steps', icon: 'grid_on' },
  { id: 'arrange', icon: 'view_week' },
  { id: 'mix', icon: 'tune' },
  { id: 'lessons', icon: 'school' },
]
const last = read('studio-view', 'jam')
const view = ref(VIEWS.some((v) => v.id === last) ? last : 'jam')
watch(view, (v) => write('studio-view', v))
const making = ref(false)
const sampling = ref(false)
const file = ref(null)
const scope = ref(null)
const title = ref(studio.song.title)
watch(() => studio.song.title, (v) => (title.value = v))

const say = (message, color = 'dark') => $q.notify({ message, color })
const name = () => title.value.trim() || t('studio.untitled')
const fileName = () => name().replace(/[^\p{L}\p{N} _.-]/gu, '').trim() || 'white-label'

function rename() {
  studio.set({ title: title.value.trim() })
}
function save() {
  say(t({ ok: 'studio.saved', empty: 'studio.empty', full: 'studio.full' }[studio.save(name())]))
}
function tempo(d) {
  studio.set({ bpm: Math.max(60, Math.min(190, studio.song.bpm + d)) }, 'bpm')
}
function setTempo(e) {
  const v = Math.round(Number(e.target.value))
  const bpm = Number.isFinite(v) && v ? Math.max(60, Math.min(190, v)) : studio.song.bpm
  studio.set({ bpm })
  e.target.value = bpm
}
/* ---------- a track in one tap ---------- */
const hhmm = () => new Date().toTimeString().slice(0, 5)
function make(genre, length) {
  making.value = false
  studio.makeNew(genre, length, `${t('studio.presets.' + genre)} ${hhmm()}`)
  view.value = 'jam'
  player.setMode('song')
  if (!player.playing.value) player.start()
}
/** The same for everybody today; the date is its name. */
function daily() {
  making.value = false
  const now = new Date()
  const day = [now.getFullYear(), now.getMonth() + 1, now.getDate()].join('-')
  studio.openDaily(day, now.toLocaleDateString(locale.value === 'en' ? 'en-GB' : locale.value, { day: 'numeric', month: 'long' }))
  view.value = 'jam'
  player.setMode('song')
  if (!player.playing.value) player.start()
}
/** A new recording is heard at once, in the pattern on the desk. */
function hearSample() {
  studio.track = 'smp'
  player.loop()
}
function playFrom(bar) {
  player.mode.value = 'song'
  player.start(bar)
}
player.onKept((n) => say(t('studio.jam.kept', { n })))

function startLesson(id) {
  studio.startLesson(id)
  view.value = id === 'shape' ? 'arrange' : 'steps'
  if (id === 'shape') player.setMode('song')
}
watch(() => studio.justDone, () => $q.notify({ message: t('studio.lessonDoneToast'), icon: 'check_circle', color: 'positive', timeout: 3200 }))

/* ---------- in and out ---------- */
const canShare = !!navigator.canShare?.({ files: [new File([''], 'a.wav', { type: 'audio/wav' })] })
async function shareAudio() {
  const note = $q.notify({ group: false, timeout: 0, spinner: true, message: t('studio.exporting'), color: 'dark' })
  let sheet = null
  try {
    const wav = await renderWav(JSON.parse(JSON.stringify(studio.song)))
    sheet = { files: [new File([wav], fileName() + '.wav', { type: 'audio/wav' })], title: name() }
    note()
    await navigator.share(sheet)
  } catch (e) {
    note()
    if (e.name === 'AbortError') return // closed by hand
    // rendering took too long for the browser to still count the tap: ask for another one
    if (sheet && e.name === 'NotAllowedError')
      $q.notify({ message: t('studio.shareReady'), color: 'dark', timeout: 9000, actions: [{ label: t('studio.shareNow'), color: 'accent', noCaps: true, handler: () => navigator.share(sheet).catch(() => {}) }] })
    else say(t('studio.exportFailed'), 'negative')
  }
}
async function exportWav() {
  const note = $q.notify({ group: false, timeout: 0, spinner: true, message: t('studio.exporting'), color: 'dark' })
  try {
    const wav = await renderWav(JSON.parse(JSON.stringify(studio.song)))
    exportFile(fileName() + '.wav', wav, { mimeType: 'audio/wav' })
    note({ spinner: false, icon: 'check', message: t('studio.exported'), timeout: 2200 })
  } catch {
    note({ spinner: false, icon: 'error', message: t('studio.exportFailed'), timeout: 4000 })
  }
}
async function exportMidi() {
  const { midiFile } = await import('@/studio/midi')
  const names = Object.fromEntries(Object.keys(studio.song.tracks).map((id) => [id, t('studio.tracks.' + id)]))
  exportFile(fileName() + '.mid', midiFile({ ...studio.song, title: name() }, names), { mimeType: 'audio/midi' })
}
async function exportJson() {
  exportFile(fileName() + '.json', JSON.stringify({ ...studio.song, title: name(), recording: await sampleText(studio.song.sample) }, null, 1), { mimeType: 'application/json' })
}
async function importJson(e) {
  const f = e.target.files[0]
  e.target.value = ''
  if (!f) return
  let song = null
  try {
    const raw = JSON.parse(await f.text())
    song = cleanSong(raw)
    if (song) song.sample = await sampleFromText(raw.recording)
  } catch {
    /* not JSON: said below */
  }
  if (song) studio.open(song)
  else say(t('studio.badCode'), 'negative')
}
async function copyCode() {
  const code = await encodeSong({ ...studio.song, title: name() })
  const web = location.protocol.startsWith('http')
  try {
    await copyToClipboard(web ? `${location.href.split('#')[0]}#/studio?t=${code}` : code)
    say(t(studio.song.sample ? 'studio.codeCopiedSample' : 'studio.codeCopied'))
  } catch {
    say(t('studio.copyFailed'), 'negative')
  }
}
/* Someone sent a link: put their track on the desk. Undo brings back yours. */
const route = useRoute()
const router = useRouter()
watch(() => route.query.t, async (code) => {
  if (!code) return
  const song = await decodeSong(code)
  router.replace({ query: {} })
  if (!song) return say(t('studio.badCode'), 'negative')
  studio.open(song)
  view.value = 'jam'
  say(t('studio.opened', { title: song.title || t('studio.untitled') }))
}, { immediate: true })
function pasteCode() {
  $q.dialog({ title: t('studio.pasteCode'), prompt: { model: '', type: 'textarea', label: t('studio.codeLabel') }, ok: { label: t('studio.open'), noCaps: true, unelevated: true }, cancel: { label: t('common.cancel'), noCaps: true, flat: true } }).onOk(async (code) => {
    const song = await decodeSong(code)
    if (song) studio.open(song)
    else say(t('studio.badCode'), 'negative')
  })
}

/* ---------- keys and the scope ---------- */
function key(e) {
  if (e.target.closest?.('input, textarea, [role=slider], .q-dialog, .q-menu')) return
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
    e.preventDefault()
    if (e.shiftKey) studio.redo()
    else studio.undo()
  } else if (e.code === 'Space' && !e.target.closest?.('button, a')) {
    e.preventDefault()
    player.toggle()
  }
}
let raf = 0
function draw() {
  const g = scope.value?.getContext('2d')
  if (g) {
    g.clearRect(0, 0, 360, 88)
    const l = levels(24)
    for (let i = 0; i < 24; i++) {
      const h = Math.max(4, (l?.[i] ?? 0) * 88)
      g.fillStyle = i < 7 ? '#ffe05e' : i < 16 ? '#ff6f9f' : '#9cc4ff'
      g.fillRect(i * 15, 88 - h, 11, h)
    }
  }
  if (player.playing.value) raf = requestAnimationFrame(draw)
}
watch(player.playing, () => {
  cancelAnimationFrame(raf)
  draw()
}, { flush: 'post' })
const away = () => document.hidden && studio.flush()
onMounted(() => {
  window.addEventListener('keydown', key)
  document.addEventListener('visibilitychange', away)
  draw()
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', key)
  document.removeEventListener('visibilitychange', away)
  studio.flush()
  studio.tidy()
  cancelAnimationFrame(raf)
})
</script>

<style lang="scss" scoped>
.headline { display: flex; align-items: center; gap: 4px; padding: 4px 0 14px; }
.title { flex: 1; min-width: 0; border: 0; background: none; color: inherit; font-size: clamp(1.4rem, 6vw, 3rem); padding: 0; line-height: 1.4; text-overflow: ellipsis; }
.title::placeholder { color: currentColor; opacity: 0.45; }
.machine { background: #1a1038; color: #fff; padding: 0 0 116px; min-height: calc(100vh - 146px); }
.body--dark .machine { background: #150c30; }
.views { display: grid; grid-template-columns: repeat(5, 1fr); margin-bottom: 18px; border-bottom: 2px solid #45327f; }
.views button { border: 0; background: none; min-height: 56px; padding: 0 2px; font-weight: 700; color: #c9bff0; cursor: pointer; border-bottom: 5px solid transparent; margin-bottom: -2px; }
.tasks { display: flex; align-items: center; gap: 14px; width: 100%; margin-top: 26px; padding: 12px 16px; border: 2px solid #45327f; border-radius: 4px; background: none; color: #fff; text-align: left; cursor: pointer; line-height: 1.35; span { flex: 1; color: #c9bff0; } b { display: block; color: #fff; } }
@media (max-width: 899px) { .views button { display: grid; justify-items: center; align-content: center; gap: 2px; font-size: 0.875rem; min-height: 58px; } .views .v-lessons { display: none; } }
.views button[aria-selected='true'] { color: #fff; border-color: #ff9b21; }
.lesson { background: #4fd2c2; color: #1a1038; padding: 14px 16px; margin-bottom: 18px; b { font-size: 1.15rem; } ul { list-style: none; margin: 8px 0 0; padding: 0; } li { display: flex; gap: 8px; line-height: 1.35; padding: 3px 0; } .ok { font-weight: 700; } .link { padding-bottom: 0; } }
.menu { min-width: 290px; padding-bottom: 8px; .q-item__label--header { color: var(--text-2); font-weight: 700; } }
.presets { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; padding: 0 16px 10px; button { min-height: 44px; border: 2px solid var(--line); background: none; color: inherit; font-weight: 650; border-radius: 4px; cursor: pointer; } button:hover { background: var(--side); color: #1a1038; } }

.transport { position: fixed; z-index: 40; inset: auto 0 0; display: flex; align-items: center; gap: 12px; padding: 10px 14px; background: #ff9b21; color: #1a1038; }
.play { flex: none; width: 60px; height: 60px; border-radius: 50%; border: 0; background: #1a1038; color: #fff; cursor: pointer; display: grid; place-items: center; }
.play:hover { background: #5b2be0; }
.modes { background: none; border-color: #1a1038; color: #1a1038; flex: 1; button { flex: 1; line-height: 1.1; font-size: 0.9375rem; padding: 4px 6px; min-height: 46px; } button + button { border-color: #1a1038; } button[aria-pressed='true'] { background: #1a1038 !important; color: #fff !important; } }
.bpm { display: flex; align-items: center; .icon-btn { width: 36px; } input { width: 48px; border: 0; background: none; text-align: center; font: 800 1.35rem var(--ui); color: inherit; font-variant-numeric: tabular-nums; appearance: textfield; padding: 0; height: 44px; } input::-webkit-inner-spin-button { display: none; } }
.sweep { display: flex; align-items: center; gap: 22px; flex: 1.4; font-weight: 700; .q-slider { min-width: 160px; } }
canvas { width: 180px; height: 44px; background: #1a1038; }
@media (max-width: 899px) { .headline { padding: 6px 0; gap: 0; .spare { display: none; } } .title { font-size: 1.25rem; } .views { margin-bottom: 10px; } .play { width: 52px; height: 52px; } .transport { bottom: var(--nav-h); padding-block: 7px; } .machine { padding-bottom: calc(var(--nav-h) + 96px); min-height: calc(100vh - 56px); } .wrap { width: calc(100% - 32px); } }
@media (max-width: 359px) { .transport { gap: 6px; padding-inline: 8px; } .play { width: 52px; height: 52px; } .modes button { padding: 2px 1px; font-size: 0.875rem; } .bpm .icon-btn { width: 28px; font-size: 20px; } .bpm input { width: 42px; font-size: 1.2rem; } }
@media (min-width: 900px) {
  .transport { padding: 12px 32px; gap: 28px; }
  .modes { flex: none; button { flex: 1 0 auto; padding: 4px 16px; font-size: 1rem; white-space: nowrap; } }
  .views { display: flex; gap: 30px; .q-icon { display: none; } }
}
</style>
