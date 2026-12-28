<template>
  <div class="bar">
    <canvas ref="cv" width="150" height="44" aria-hidden="true" />
    <div class="txt"><b>{{ t('story.playing', { title: song.title || t('studio.untitled') }) }}</b><span>{{ mine ? t('story.yours') : t('story.house') }}</span></div>
    <button v-if="!settings.sound" type="button" class="link" @click="settings.set({ sound: true })">{{ t('story.soundOn') }}</button>
    <button v-else-if="studio.library.length > 1" type="button" class="link">{{ t('story.pickTrack') }}
      <q-menu fit><q-list>
        <q-item v-for="s in studio.library" :key="s.id" v-close-popup clickable :active="s.id === song.id" @click="studio.setBand(s.id)"><q-item-section>{{ s.title || t('studio.untitled') }}</q-item-section></q-item>
      </q-list></q-menu>
    </button>
    <router-link v-else-if="!mine" class="link" to="/studio">{{ t('story.makeTrack') }}</router-link>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { levels } from '@/studio/engine'
import { useStudio } from '@/stores/studio'
import { useSettings } from '@/stores/settings'

defineProps({ song: { type: Object, required: true }, mine: Boolean })
const { t } = useI18n()
const studio = useStudio()
const settings = useSettings()
const cv = ref(null)
let raf = 0
onMounted(() => {
  const g = cv.value.getContext('2d')
  const draw = () => {
    g.clearRect(0, 0, 150, 44)
    g.fillStyle = '#ff4f8b'
    const l = levels(15)
    for (let i = 0; i < 15; i++) { const h = Math.max(3, (l?.[i] ?? 0) * 44); g.fillRect(i * 10, 44 - h, 7, h) }
    raf = requestAnimationFrame(draw)
  }
  draw()
})
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<style scoped>
.bar { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 16px; padding: 12px 16px; background: #1a1038; color: #fff; }
canvas { width: 75px; height: 22px; }
.txt { flex: 1; min-width: 150px; line-height: 1.25; }
.txt span { display: block; color: #c9bff0; }
.link { color: #fff; padding: 6px 0; font-size: 1rem; }
</style>
