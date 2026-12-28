<template>
  <div class="pats" role="group" :aria-label="t('studio.patterns')">
    <button
      v-for="(p, i) in PATTERNS" :key="p" type="button" class="pat display" :aria-label="t('studio.pattern', { n: p })" :aria-pressed="studio.pattern === i"
      :class="{ blank: isEmptyPattern(studio.song.patterns[i]), heard: heard === i, next: heard >= 0 && studio.pattern === i && heard !== i }" @click="$emit('pick', i)"
    >{{ p }}</button>
  </div>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import { useStudio } from '@/stores/studio'
import { PATTERNS, isEmptyPattern } from '@/studio/model'
defineProps({ heard: { type: Number, default: -1 } })
defineEmits(['pick'])
const { t } = useI18n()
const studio = useStudio()
</script>

<style scoped>
.pats { display: flex; gap: 8px; }
.pat { width: 52px; height: 52px; border-radius: 50%; border: 0; background: #fff; color: #1a1038; font-size: 1.2rem; cursor: pointer; flex: none; }
.pat.blank { background: transparent; color: #fff; box-shadow: inset 0 0 0 2px #7a68b4; }
.pat[aria-pressed='true'] { background: #ff9b21; color: #1a1038; box-shadow: none; }
.pat.heard { outline: 3px solid #fff; outline-offset: 2px; }
.pat.next { animation: wait 0.5s steps(2, jump-none) infinite; }
@media (max-width: 899px) { .pats { gap: 6px; } .pat { width: 46px; height: 46px; } .heard { outline-offset: 0 !important; } }
@media (max-width: 359px) { .pats { gap: 4px; } .pat { width: 42px; height: 42px; } }
@keyframes wait { to { opacity: 0.45; } }
</style>
