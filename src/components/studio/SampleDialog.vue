<template>
  <q-dialog v-model="open" position="bottom" @hide="reset">
    <div class="sheet smp" role="dialog" aria-labelledby="smp-title">
      <header class="sheet-head"><h2 id="smp-title" class="display">{{ t('studio.smp.title') }}</h2><button class="icon-btn" type="button" :aria-label="t('common.close')" @click="open = false"><q-icon name="close" /></button></header>
      <p>{{ t('studio.smp.text', { n: MAX_SECONDS }) }}</p>

      <button v-if="!data" type="button" class="big" :class="{ on: state === 'rec' }" :disabled="state === 'work'" :style="{ '--p': progress }" @click="state === 'rec' ? finish() : record()">
        <q-icon :name="state === 'rec' ? 'stop' : 'mic'" size="46px" />
        <span aria-live="polite">{{ t(`studio.smp.${state}`) }}</span>
      </button>

      <template v-else>
        <canvas ref="wave" width="960" height="200" aria-hidden="true" />
        <label v-if="spare > RATE / 5" class="from">{{ t('studio.smp.from') }}
          <q-slider v-model="from" :min="0" :max="spare" :step="RATE / 50" class="tint" :style="{ '--tint': 'var(--action)' }" track-size="8px" thumb-size="28px" @change="listen" />
        </label>
        <div class="acts">
          <button type="button" class="btn btn--line" @click="listen"><q-icon name="play_arrow" size="24px" />{{ t('common.play') }}</button>
          <button type="button" class="btn btn--line" @click="again"><q-icon name="mic" size="22px" />{{ t('studio.smp.again') }}</button>
          <button type="button" class="btn use" @click="use">{{ t('studio.smp.use') }}</button>
        </div>
      </template>

      <p v-if="problem" class="problem" role="alert">{{ t('studio.smp.' + problem) }}</p>
      <div class="more">
        <button type="button" class="link" @click="file.click()">{{ t('studio.smp.file') }}</button>
        <button v-if="studio.song.sample && !data" type="button" class="link" @click="drop">{{ t('studio.smp.drop') }}</button>
      </div>
      <input ref="file" type="file" accept="audio/*" hidden @change="load" />
    </div>
  </q-dialog>
</template>

<script setup>
/* Four seconds of the world outside: record, trim, put it in the track. */
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useStudio } from '@/stores/studio'
import { audio, stop } from '@/studio/engine'
import { MAX_SECONDS, RATE, cut, decode, firstSound, keepSample } from '@/services/samples'

const open = defineModel({ type: Boolean })
const emit = defineEmits(['used'])
const { t } = useI18n()
const studio = useStudio()
const state = ref('idle') // idle | rec | work
const progress = ref(0)
const problem = ref('')
const data = ref(null)
const from = ref(0)
const file = ref(null)
const wave = ref(null)
const spare = computed(() => Math.max(0, (data.value?.length ?? 0) - MAX_SECONDS * RATE))
let recorder = null
let stream = null
let timer = 0
let playing = null

async function record() {
  problem.value = ''
  stop(0.1)
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') return void (problem.value = 'noMic')
  try {
    // the raw room, not a phone call: the browser's clean-up eats music
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true } })
  } catch (e) {
    problem.value = e.name === 'NotAllowedError' ? 'denied' : 'noMic'
    return
  }
  if (!open.value) return release() // closed while the browser was asking
  const chunks = []
  recorder = new MediaRecorder(stream)
  recorder.ondataavailable = (e) => chunks.push(e.data)
  recorder.onstop = () => {
    const { mimeType } = recorder
    release()
    if (open.value) take(new Blob(chunks, { type: mimeType }))
  }
  recorder.start()
  state.value = 'rec'
  const began = performance.now()
  timer = setInterval(() => {
    progress.value = (performance.now() - began) / 1000 / MAX_SECONDS
    if (progress.value >= 1) finish()
  }, 50)
}
function finish() {
  clearInterval(timer)
  progress.value = 0
  if (recorder?.state === 'recording') recorder.stop()
  state.value = 'work'
}
function release() {
  clearInterval(timer)
  stream?.getTracks().forEach((x) => x.stop())
  stream = null
  recorder = null
}
async function take(blob) {
  state.value = 'work'
  problem.value = ''
  try {
    const heard = await decode(blob, audio())
    const at = firstSound(heard)
    if (at < 0) problem.value = 'silent'
    else {
      data.value = heard.subarray(at)
      from.value = 0
      nextTick(draw)
    }
  } catch {
    problem.value = 'broken'
  }
  state.value = 'idle'
}
function load(e) {
  const f = e.target.files[0]
  e.target.value = ''
  if (!f) return
  hush()
  data.value = null
  take(f)
}

function draw() {
  const g = wave.value?.getContext('2d')
  if (!g) return
  const { width: w, height: h } = wave.value
  const d = data.value
  const colour = getComputedStyle(wave.value).color
  g.clearRect(0, 0, w, h)
  const end = from.value + MAX_SECONDS * RATE
  for (let x = 0; x < w; x += 6) {
    const a = Math.floor((x / w) * d.length)
    const b = Math.max(a + 1, Math.floor(((x + 6) / w) * d.length))
    let m = 0
    for (let i = a; i < b; i += Math.max(1, (b - a) >> 6)) m = Math.max(m, Math.abs(d[i]))
    g.fillStyle = a >= from.value && a < end ? '#ff4f8b' : colour
    const y = Math.max(3, m * h)
    g.fillRect(x, (h - y) / 2, 4, y)
  }
}
watch(from, draw)

function hush() {
  try {
    playing?.stop()
  } catch {
    /* already over */
  }
  playing = null
}
function listen() {
  hush()
  const pcm = cut(data.value, from.value)
  if (!pcm) return
  const ctx = audio()
  const buf = ctx.createBuffer(1, pcm.length, RATE)
  const out = buf.getChannelData(0)
  for (let i = 0; i < pcm.length; i++) out[i] = pcm[i] / 32768
  playing = ctx.createBufferSource()
  playing.buffer = buf
  playing.connect(ctx.destination)
  playing.start()
}
async function use() {
  const pcm = cut(data.value, from.value)
  if (!pcm) return void (problem.value = 'silent')
  hush()
  studio.useSample(await keepSample(pcm))
  open.value = false
  emit('used')
}
function again() {
  hush()
  data.value = null
  record()
}
function drop() {
  studio.dropSample()
  open.value = false
}
function reset() {
  hush()
  if (recorder?.state === 'recording') recorder.stop()
  release()
  data.value = null
  state.value = 'idle'
  progress.value = 0
  problem.value = ''
}
onBeforeUnmount(reset)
</script>

<style lang="scss" scoped>
.smp { width: min(560px, 100vw); border-radius: 10px 10px 0 0 !important; padding-bottom: calc(20px + env(safe-area-inset-bottom)); p { line-height: 1.5; } }
.big { position: relative; display: grid; place-items: center; align-content: center; gap: 4px; width: 190px; height: 190px; margin: 22px auto 14px; border: 0; border-radius: 50%; background: #1a1038; color: #fff; font-weight: 700; font-size: 1.0625rem; cursor: pointer; box-shadow: 0 0 0 5px var(--paper), 0 0 0 9px #ff4f8b; }
.big span { max-width: 130px; line-height: 1.15; }
.big.on { background: conic-gradient(#ff4f8b calc(var(--p) * 1turn), #1a1038 0); }
.big[disabled] { opacity: 0.6; }
canvas { width: 100%; height: 100px; margin: 16px 0 8px; color: var(--hair); display: block; }
.from { display: block; font-weight: 700; .q-slider { padding: 0 14px; box-sizing: border-box; } }
.acts { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; .btn--line { color: var(--text); flex: 1; padding-inline: 12px; } .use { flex: 1 0 100%; } }
.problem { margin-top: 12px; padding: 10px 14px; background: #ffe05e; color: #1a1038; font-weight: 600; border-radius: 4px; }
.more { display: flex; flex-wrap: wrap; gap: 4px 24px; margin-top: 6px; }
</style>
