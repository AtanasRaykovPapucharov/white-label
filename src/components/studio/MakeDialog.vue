<template>
  <q-dialog v-model="open" position="bottom" :full-width="false">
    <div class="sheet make" role="dialog" aria-labelledby="make-title">
      <header class="sheet-head"><h2 id="make-title" class="display">{{ t('studio.make.title') }}</h2><button class="icon-btn" type="button" :aria-label="t('common.close')" @click="open = false"><q-icon name="close" /></button></header>
      <button type="button" class="day" @click="$emit('daily')"><q-icon name="today" size="28px" /><span><b>{{ t('studio.make.daily') }}</b>{{ t('studio.make.dailyText') }}</span></button>
      <h3>{{ t('studio.make.ride') }}</h3>
      <div class="rides">
        <button v-for="l in LENGTHS" :key="l" type="button" :aria-pressed="length === l" @click="length = l"><b>{{ t(`studio.make.${l}`) }}</b><span>{{ t('studio.make.bars', { n: shapeOf(l).chain.length }) }}</span></button>
      </div>
      <h3>{{ t('studio.make.mood') }}</h3>
      <div class="moods">
        <button v-for="g in GENRE_IDS" :key="g" type="button" :class="g" @click="$emit('go', g, length)"><b>{{ t('studio.make.moods.' + g) }}</b><span>{{ t('studio.presets.' + g) }}</span></button>
      </div>
      <p>{{ t('studio.make.note') }}</p>
    </div>
  </q-dialog>
</template>

<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { GENRE_IDS } from '@/studio/model'
import { LENGTHS, shapeOf } from '@/studio/ideas'
const open = defineModel({ type: Boolean })
defineEmits(['go', 'daily'])
const { t } = useI18n()
const length = ref('short')
</script>

<style lang="scss" scoped>
.make { width: min(560px, 100vw); border-radius: 10px 10px 0 0 !important; padding-bottom: calc(24px + env(safe-area-inset-bottom)); }
h3 { font: 800 1.0625rem var(--ui); margin: 14px 0 8px; }
.day { display: flex; align-items: center; gap: 14px; width: 100%; padding: 10px 14px; border: 0; border-radius: 4px; background: #1a1038; color: #fff; text-align: left; line-height: 1.3; cursor: pointer; b { display: block; } }
.body--dark .day { background: #fff; color: #1a1038; }
p { margin-top: 14px; line-height: 1.45; }
.rides { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; button { min-height: 66px; padding: 6px; border: 2px solid var(--line); border-radius: 4px; background: none; color: inherit; cursor: pointer; line-height: 1.2; } b { display: block; } [aria-pressed='true'] { background: var(--ink); color: #fff; } }
.body--dark .rides [aria-pressed='true'] { background: #fff; color: #1a1038; }
.moods { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; button { min-height: 72px; padding: 10px 14px; border: 0; border-radius: 4px; color: #1a1038; text-align: left; cursor: pointer; line-height: 1.2; } b { display: block; font-size: 1.125rem; } }
.moods button:active { transform: translateY(2px); }
.house { background: #ff9b21; } .acid { background: #ffe05e; } .jungle { background: #4fd2c2; } .triphop { background: #b79cff; } .ambient { background: #9cc4ff; } .garage { background: #ff7fab; }
</style>
