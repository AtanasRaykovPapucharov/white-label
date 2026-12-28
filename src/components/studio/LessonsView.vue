<template>
  <div>
    <p class="say">{{ t('studio.lessonsText') }}</p>
    <ul>
      <li v-for="l in LESSONS" :key="l.id" :class="{ done: studio.done[l.id] }">
        <PersonArt :id="l.who" :style="{ background: tint[l.who] }" />
        <div class="b">
          <h2>{{ t(`studio.lessons.${l.id}.title`) }}<q-icon v-if="studio.done[l.id]" name="check_circle" size="24px" /></h2>
          <p>{{ t(`studio.lessons.${l.id}.from`) }}</p>
          <ol><li v-for="(p, i) in l.parts" :key="i">{{ t(`studio.lessons.${l.id}.parts[${i}]`) }}</li></ol>
          <button type="button" class="btn btn--small go" @click="$emit('start', l.id)">{{ t(studio.done[l.id] ? 'studio.lessonAgain' : 'studio.lessonStart') }}</button>
        </div>
      </li>
    </ul>
  </div>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import { useStudio } from '@/stores/studio'
import { LESSONS } from '@/studio/lessons'
import PersonArt from '@/components/art/PersonArt.vue'
defineEmits(['start'])
const { t } = useI18n()
const studio = useStudio()
const tint = { danny: '#ff9b21', sunna: '#9cc4ff', moss: '#4fd2c2', priya: '#ff7fab' }
</script>

<style lang="scss" scoped>
.say { line-height: 1.5; margin-bottom: 20px; max-width: 62ch; color: #c9bff0; }
ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 12px; }
ul > li { display: grid; grid-template-columns: 84px 1fr; background: #281a52; }
.art { height: 100%; width: 84px; padding-top: 14px; }
.b { padding: 14px 16px 18px; }
h2 { font: 800 1.25rem/1.25 var(--ui); display: flex; align-items: center; gap: 8px; .q-icon { color: #4fd2c2; } }
.b p { margin: 4px 0 10px; line-height: 1.4; color: #dcd4f7; }
ol { margin: 0 0 14px; padding-left: 20px; line-height: 1.45; }
.go { background: #fff !important; color: #1a1038 !important; border-color: #fff !important; &:hover { background: #ff9b21 !important; border-color: #ff9b21 !important; } }
@media (min-width: 900px) { ul { grid-template-columns: 1fr 1fr; } ul > li { grid-template-columns: 130px 1fr; } .art { width: 130px; } }
</style>
