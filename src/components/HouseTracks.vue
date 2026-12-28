<template>
  <ul class="house">
    <li v-for="p in list" :key="p.id">
      <button type="button" class="row-btn" :aria-pressed="now === p.id" @click="toggle(p)">
        <q-icon :name="now === p.id ? 'stop' : 'play_arrow'" size="26px" />
        <b>{{ p.song.title }}</b>
        <span>{{ t('studio.presets.' + p.id) }}, {{ p.song.bpm }}</span>
      </button>
    </li>
  </ul>
</template>

<script setup>
import { onBeforeUnmount, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { PRESETS, PRESET_IDS } from '@/studio/presets'
import { onChange, play, stopFor } from '@/studio/engine'

const { t } = useI18n()
const list = PRESET_IDS.map((id) => ({ id, song: PRESETS[id]() }))
const now = ref(null)
const off = onChange((s) => (now.value = s.owner === 'house' ? list.find((p) => p.song.id === s.id)?.id : null))
function toggle(p) {
  if (now.value === p.id) stopFor('house', 0.3)
  else play(p.song, { owner: 'house', level: 0.85 })
}
onBeforeUnmount(() => (off(), stopFor('house', 0.5)))
</script>

<style scoped>
.house { list-style: none; margin: 0; padding: 0; border-top: 2px solid currentColor; }
.row-btn { display: grid; grid-template-columns: 34px 1fr auto; align-items: center; gap: 10px; width: 100%; min-height: 56px; padding: 6px 4px; border: 0; border-bottom: 1px solid rgb(255 255 255 / 0.35); background: none; color: inherit; text-align: left; cursor: pointer; }
.row-btn b { font-size: 1.125rem; font-weight: 700; }
.row-btn:hover, .row-btn[aria-pressed='true'] { background: #fff; color: #1a1038; }
</style>
