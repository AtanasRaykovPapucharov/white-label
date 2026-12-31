<template>
  <div class="wrap crate">
    <h1 class="display">{{ t('crate.title') }}</h1>

    <section>
      <div class="head"><h2 class="display">{{ t('crate.endings') }}</h2><p>{{ t('story.found', { n: game.found, all: ENDINGS.length }) }}. {{ t('crate.readings', { n: game.readings }) }}</p></div>
      <ul class="sleeves">
        <li v-for="id in ENDINGS" :key="id" :class="{ no: !game.endings[id] }">
          <div class="sleeve" :class="id">
            <SceneArt v-if="game.endings[id]" :id="'end_' + id" pov="sunna" />
            <svg v-else viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="38" fill="none" stroke="currentColor" stroke-width="1.6" /><circle cx="50" cy="50" r="14" fill="none" stroke="currentColor" stroke-width="1.6" /><circle cx="50" cy="50" r="2" fill="currentColor" /></svg>
          </div>
          <template v-if="game.endings[id]"><b>{{ t('crate.names.' + id) }}</b><p v-if="game.content">{{ game.content.endings[id] }}</p></template>
          <b v-else>{{ t('crate.endingLocked') }}</b>
        </li>
      </ul>
    </section>

    <section>
      <div class="head row"><h2 class="display">{{ t('crate.tracks') }}</h2><button v-if="studio.library.length" type="button" class="btn btn--small" @click="tape.load(tape.id ?? studio.library[0].id)"><q-icon name="headphones" size="22px" />{{ t('crate.tape.all') }}</button></div>
      <p v-if="studio.library.length" class="tip">{{ t('crate.tape.text') }}</p>
      <div v-if="!studio.library.length" class="none"><p>{{ t('studio.emptyLibrary') }}</p><router-link class="btn" to="/studio">{{ t('crate.makeFirst') }}</router-link></div>
      <ul v-else class="mine">
        <li v-for="s in studio.library" :key="s.id" class="paper">
          <button class="pic" type="button" :aria-label="`${t('crate.cover.title')}: ${s.title || t('studio.untitled')}`" :style="{ '--side': TINTS[coverOf(s).tint] }" @click="sleeve = s.id"><SceneArt :id="coverOf(s).art" pov="sunna" /></button>
          <button class="icon-btn go" type="button" :aria-label="t(now === s.id ? 'common.stop' : 'common.play')" @click="toggle(s)"><q-icon :name="now === s.id ? 'stop' : 'play_arrow'" size="30px" /></button>
          <div class="nm"><b>{{ s.title || t('studio.untitled') }}</b><span>{{ s.bpm }} BPM, {{ clock(songSeconds(s)) }}</span></div>
          <button v-if="studio.bandTrack?.id !== s.id" type="button" class="link" @click="studio.setBand(s.id)">{{ t('studio.setBand') }}</button>
          <span v-else class="band"><q-icon name="check" size="20px" />{{ t('studio.band') }}</span>
          <button class="icon-btn" type="button" :aria-label="t('crate.openInStudio')" @click="edit(s)"><q-icon name="edit" /></button>
          <button class="icon-btn" type="button" :aria-label="t('common.delete')" @click="remove(s)"><q-icon name="delete" /></button>
        </li>
      </ul>
    </section>

    <section v-if="game.content">
      <div class="head"><h2 class="display">{{ t('crate.map.title') }}</h2><p>{{ t('crate.map.sum', { a: count.scenes, b: count.allScenes, c: count.choices, d: count.allChoices }) }}</p></div>
      <ol class="map">
        <li v-for="c in map" :key="c.id" :class="c.pov">
          <span class="num display">{{ chapterNo(c.id, locale) }}</span>
          <div><b>{{ game.content.chapters[c.id].title }}</b>
            <ul><li v-for="s in c.scenes" :key="s.id" :class="{ seen: s.seen, whole: s.seen && s.taken === s.all }" :style="{ '--p': s.all ? s.taken / s.all : 1 }"><span class="sr">{{ s.seen ? `${game.content.scenes[s.id].title}: ${s.taken}/${s.all}` : t('crate.map.unseen') }}</span><q-tooltip v-if="s.seen">{{ game.content.scenes[s.id].title }}<template v-if="s.all">, {{ s.taken }}/{{ s.all }}</template></q-tooltip></li></ul>
          </div>
        </li>
      </ol>
      <p class="tip">{{ t('crate.map.text') }}</p>
    </section>
    <CoverDialog v-model="sleeve" />
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useQuasar } from 'quasar'
import { useRouter } from 'vue-router'
import { useGame } from '@/stores/game'
import { useStudio } from '@/stores/studio'
import { useTape } from '@/stores/tape'
import { CHAPTERS, ENDINGS, SCENES } from '@/story/book'
import { TINTS, coverOf } from '@/studio/cover'
import { songSeconds } from '@/studio/model'
import { chapterNo, clock } from '@/services/labels'
import { onChange, play, stopFor } from '@/studio/engine'
import CoverDialog from '@/components/CoverDialog.vue'
import SceneArt from '@/components/art/SceneArt.vue'

const { t, locale } = useI18n()
const $q = useQuasar()
const router = useRouter()
const game = useGame()
const studio = useStudio()
watch(locale, (l) => game.loadText(l), { immediate: true })

const tape = useTape()
const sleeve = ref(null)

/* The grooves: every scene of every chapter, and how many of its ways were taken. */
const map = computed(() =>
  CHAPTERS.map((c) => ({
    ...c,
    scenes: Object.entries(SCENES).filter(([, s]) => s.ch === c.id).map(([id, s]) => ({ id, seen: !!game.seen[id], taken: (s.choices ?? []).filter((x) => game.taken(id, x.id)).length, all: s.choices?.length ?? 0 })),
  })),
)
const count = computed(() => {
  const all = map.value.flatMap((c) => c.scenes)
  const sum = (k) => all.reduce((n, s) => n + s[k], 0)
  return { scenes: all.filter((s) => s.seen).length, allScenes: all.length, choices: sum('taken'), allChoices: sum('all') }
})

const now = ref(null)
const off = onChange((s) => (now.value = s.owner === 'crate' ? s.id : null))
const toggle = (s) => (now.value === s.id ? stopFor('crate', 0.3) : play(s, { owner: 'crate' }))
function edit(s) {
  studio.open(s)
  router.push('/studio')
}
function remove(s) {
  $q.dialog({ title: t('crate.deleteTitle', { title: s.title || t('studio.untitled') }), message: t('crate.deleteText'), cancel: { label: t('common.cancel'), flat: true, noCaps: true }, ok: { label: t('common.delete'), color: 'negative', noCaps: true, unelevated: true } }).onOk(() => {
    if (now.value === s.id) stopFor('crate')
    if (tape.id === s.id) tape.eject()
    studio.remove(s.id)
  })
}
onBeforeUnmount(() => (off(), stopFor('crate', 0.5)))
</script>

<style lang="scss" scoped>
.crate { padding: 20px 0 64px; }
h1 { font-size: clamp(3rem, 14vw, 7rem); }
section { margin-top: 36px; }
.head { margin-bottom: 18px; h2 { font-size: clamp(1.6rem, 5vw, 2.4rem); margin-bottom: 4px; } p { font-size: 1.1rem; } }
.sleeves { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(2, 1fr); gap: 24px 14px; b { display: block; font-size: 1.15rem; line-height: 1.25; margin-top: 10px; } p { line-height: 1.4; margin-top: 2px; } }
.sleeve { aspect-ratio: 1; background: #fff; --side: #9cc4ff; &.four { --side: #ff9b21; } }
.no .sleeve { background: none; border: 2px dashed currentColor; opacity: 0.75; }
.row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 8px !important; }
.tip { line-height: 1.5; margin-bottom: 14px; max-width: 62ch; }
.pic { width: 54px; height: 54px; padding: 0; border: 0; overflow: hidden; cursor: pointer; flex: none; }
.map { list-style: none; margin: 0 0 14px; padding: 0; display: grid; gap: 10px; > li { display: grid; grid-template-columns: 54px 1fr; gap: 14px; align-items: center; } b { display: block; margin-bottom: 5px; } ul { list-style: none; margin: 0; padding: 0; display: flex; gap: 4px; } ul li { flex: 1; height: 22px; background: color-mix(in srgb, currentColor 16%, transparent); } .seen { background: linear-gradient(90deg, currentColor calc(var(--p) * 100%), color-mix(in srgb, currentColor 45%, transparent) 0); } }
.num { display: grid; place-items: center; width: 54px; height: 54px; border-radius: 50%; color: #1a1038; background: #ff9b21; }
.sunna .num { background: #9cc4ff; }
.crate { padding-bottom: 150px !important; }
.none { display: grid; gap: 14px; justify-items: start; font-size: 1.15rem; }
.mine { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
.mine li { display: flex; align-items: center; flex-wrap: wrap; gap: 4px 10px; padding: 10px 12px; }
.go { background: var(--uv); color: #fff; &:hover { background: var(--ink); } }
.nm { flex: 1; min-width: 160px; line-height: 1.3; b { display: block; font-size: 1.15rem; } }
.band { display: inline-flex; align-items: center; gap: 6px; font-weight: 700; min-height: 44px; }
@media (min-width: 900px) { .map { grid-template-columns: 1fr 1fr; gap: 14px 48px; } }
@media (min-width: 700px) { .sleeves { grid-template-columns: repeat(3, 1fr); gap: 32px 24px; } }
@media (min-width: 1100px) { .sleeves { grid-template-columns: repeat(6, 1fr); gap: 20px; } }
</style>
