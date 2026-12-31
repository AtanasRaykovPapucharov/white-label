<template>
  <q-dialog v-model="open">
    <div v-if="song" class="sheet cov" role="dialog" aria-labelledby="cov-title">
      <header class="sheet-head"><h2 id="cov-title" class="display">{{ t('crate.cover.title') }}</h2><button class="icon-btn" type="button" :aria-label="t('common.close')" @click="open = false"><q-icon name="close" /></button></header>
      <div class="view"><canvas ref="view" width="600" height="600" role="img" :aria-label="song.title" /></div>
      <h3>{{ t('crate.cover.colour') }}</h3>
      <div class="tints"><button v-for="(c, i) in TINTS" :key="c" type="button" :style="{ background: c }" :aria-label="`${t('crate.cover.colour')} ${i + 1}`" :aria-pressed="cover.tint === i" @click="change({ tint: i })" /></div>
      <h3>{{ t('crate.cover.picture') }}</h3>
      <div class="arts">
        <button v-for="a in arts" :key="a" type="button" :aria-label="a" :aria-pressed="cover.art === a" :style="{ '--side': TINTS[cover.tint] }" @click="change({ art: a })"><SceneArt :id="a" pov="sunna" /></button>
      </div>
      <p v-if="more">{{ t('crate.cover.more', { n: more }) }}</p>
      <div class="acts">
        <button v-if="canShare" type="button" class="btn" @click="share"><q-icon name="ios_share" size="22px" />{{ t('studio.shareNow') }}</button>
        <button type="button" class="btn" :class="{ 'btn--line': canShare }" @click="save"><q-icon name="download" size="22px" />{{ t('crate.cover.save') }}</button>
      </div>
    </div>
  </q-dialog>
</template>

<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { exportFile } from 'quasar'
import { useStudio } from '@/stores/studio'
import { useGame } from '@/stores/game'
import { SCENES } from '@/story/book'
import { FREE_ART, TINTS, coverOf, drawCover, toBlob } from '@/studio/cover'
import SceneArt from '@/components/art/SceneArt.vue'

const id = defineModel({ type: String, default: null })
const { t } = useI18n()
const studio = useStudio()
const game = useGame()
const view = ref(null)
const open = computed({ get: () => !!id.value, set: (v) => v || (id.value = null) })
const song = computed(() => studio.library.find((s) => s.id === id.value))
const cover = computed(() => (song.value ? coverOf(song.value) : null))
const all = [...new Set([...FREE_ART, ...Object.values(SCENES).map((s) => s.art)])]
const arts = computed(() => {
  const mine = new Set([...FREE_ART, ...Object.keys(game.seen).map((s) => SCENES[s]?.art)])
  return all.filter((a) => mine.has(a))
})
const more = computed(() => all.length - arts.value.length)
const words = () => ({ title: song.value.title || t('studio.untitled'), by: game.save?.band || t('title'), cover: cover.value })

const change = (patch) => studio.patchSaved(id.value, { cover: { ...cover.value, ...patch } })
let turn = 0
async function draw() {
  await nextTick()
  if (!view.value || !song.value) return
  const mine = ++turn
  const c = await drawCover(words(), 600)
  if (mine === turn) view.value?.getContext('2d').drawImage(c, 0, 0) // a later choice may already be drawn
}
watch([id, cover], () => id.value && draw())

const name = () => words().title.replace(/[^\p{L}\p{N} _.-]/gu, '').trim() || 'white-label'
const canShare = !!navigator.canShare?.({ files: [new File([''], 'a.png', { type: 'image/png' })] })
async function save() {
  exportFile(name() + '.png', await toBlob(await drawCover(words(), 1500)), { mimeType: 'image/png' })
}
async function share() {
  const png = await toBlob(await drawCover(words(), 1500))
  navigator.share({ files: [new File([png], name() + '.png', { type: 'image/png' })] }).catch(() => {})
}
</script>

<style lang="scss" scoped>
.cov { width: min(560px, 100vw - 24px); }
.view { max-width: 340px; margin: 6px auto 0; canvas { width: 100%; display: block; background: var(--hair); } }
h3 { font: 800 1.0625rem var(--ui); margin: 16px 0 8px; }
.tints { display: grid; grid-template-columns: repeat(6, 1fr); gap: 6px; button { height: 46px; border: 0; border-radius: 4px; cursor: pointer; } }
.arts { display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; button { aspect-ratio: 1; padding: 0; border: 0; cursor: pointer; overflow: hidden; } }
[aria-pressed='true'] { outline: 4px solid var(--text); outline-offset: 1px; }
p { margin-top: 12px; line-height: 1.45; }
.acts { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px; .btn { flex: 1; } .btn--line { color: var(--text); } }
</style>
