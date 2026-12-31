<template>
  <span v-now="now" class="lane" aria-hidden="true">
    <span v-for="i in 16" :key="i" class="c" :data-i="i - 1" :class="{ q: (i - 1) % 8 < 4 }"><i v-for="(m, k) in marks[i - 1]" :key="k" :style="m" /></span>
  </span>
</template>

<script setup>
/* A part's sixteen steps at a glance: drums as dots in rows, notes as a contour. */
import { computed } from 'vue'
import { HOLD, owners } from '@/studio/model'
import { vNow } from '@/services/playhead'
const props = defineProps({ part: { type: Object, required: true }, pattern: { type: Object, required: true }, now: { type: Object, required: true } })
const marks = computed(() => {
  if (props.part.id !== 'beat') {
    const row = props.pattern[props.part.id]
    return owners(row).map((n, i) => (n < 0 ? [] : [{ bottom: 6 + n * 8.6 + '%', left: row[i] === HOLD ? '-3px' : '0' }]))
  }
  const rows = [['kick', 4], ['snare', 34], ['clap', 34], ['perc', 56], ['hat', 80], ['ohat', 80], ['fx', 56]]
  return Array.from({ length: 16 }, (_, i) => rows.filter(([id]) => props.pattern[id][i] > 0).map(([, y]) => ({ bottom: y + '%', left: 0 })))
})
</script>

<style scoped>
.lane { display: grid; grid-template-columns: repeat(16, 1fr); gap: 2px; height: 34px; width: 100%; }
.c { position: relative; background: rgb(26 16 56 / 0.1); }
.c.q { background: rgb(26 16 56 / 0.18); }
.c i { position: absolute; right: 0; height: 5px; background: currentColor; }

@media (max-width: 899px) { .lane { gap: 1px; height: 32px; } .c i { height: 4px; } }
</style>
