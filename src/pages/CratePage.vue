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
      <div class="head"><h2 class="display">{{ t('crate.tracks') }}</h2></div>
      <div v-if="!studio.library.length" class="none"><p>{{ t('studio.emptyLibrary') }}</p><router-link class="btn" to="/studio">{{ t('crate.makeFirst') }}</router-link></div>
      <ul v-else class="mine">
        <li v-for="s in studio.library" :key="s.id" class="paper">
          <button class="icon-btn go" type="button" :aria-label="t(now === s.id ? 'common.stop' : 'common.play')" @click="toggle(s)"><q-icon :name="now === s.id ? 'stop' : 'play_arrow'" size="30px" /></button>
          <div class="nm"><b>{{ s.title || t('studio.untitled') }}</b><span>{{ s.bpm }} BPM, {{ clock(songSeconds(s)) }}</span></div>
          <button v-if="studio.bandTrack?.id !== s.id" type="button" class="link" @click="studio.setBand(s.id)">{{ t('studio.setBand') }}</button>
          <span v-else class="band"><q-icon name="check" size="20px" />{{ t('studio.band') }}</span>
          <button class="icon-btn" type="button" :aria-label="t('crate.openInStudio')" @click="edit(s)"><q-icon name="edit" /></button>
          <button class="icon-btn" type="button" :aria-label="t('common.delete')" @click="remove(s)"><q-icon name="delete" /></button>
        </li>
      </ul>
    </section>
  </div>
</template>

<script setup>
import { onBeforeUnmount, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useQuasar } from 'quasar'
import { useRouter } from 'vue-router'
import { useGame } from '@/stores/game'
import { useStudio } from '@/stores/studio'
import { ENDINGS } from '@/story/book'
import { songSeconds } from '@/studio/model'
import { clock } from '@/services/labels'
import { onChange, play, stopFor } from '@/studio/engine'
import SceneArt from '@/components/art/SceneArt.vue'

const { t, locale } = useI18n()
const $q = useQuasar()
const router = useRouter()
const game = useGame()
const studio = useStudio()
watch(locale, (l) => game.loadText(l), { immediate: true })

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
.none { display: grid; gap: 14px; justify-items: start; font-size: 1.15rem; }
.mine { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
.mine li { display: flex; align-items: center; flex-wrap: wrap; gap: 4px 10px; padding: 10px 12px; }
.go { background: var(--uv); color: #fff; &:hover { background: var(--ink); } }
.nm { flex: 1; min-width: 160px; line-height: 1.3; b { display: block; font-size: 1.15rem; } }
.band { display: inline-flex; align-items: center; gap: 6px; font-weight: 700; min-height: 44px; }
@media (min-width: 700px) { .sleeves { grid-template-columns: repeat(3, 1fr); gap: 32px 24px; } }
@media (min-width: 1100px) { .sleeves { grid-template-columns: repeat(6, 1fr); gap: 20px; } }
</style>
