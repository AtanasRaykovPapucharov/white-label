<template>
  <p>
    <template v-for="(s, i) in parts" :key="i">
      <button v-if="s.term" type="button" class="term" :aria-label="s.text">
        {{ s.text }}
        <q-menu anchor="bottom middle" self="top middle" :offset="[0, 8]" max-width="300px">
          <div class="note"><b>{{ terms[s.term]?.name }}</b>{{ terms[s.term]?.text }}</div>
        </q-menu>
      </button>
      <em v-else-if="s.em">{{ s.text }}</em>
      <template v-else>{{ s.text }}</template>
    </template>
  </p>
</template>

<script setup>
import { computed } from 'vue'
const props = defineProps({ text: { type: String, required: true }, terms: { type: Object, default: () => ({}) }, band: { type: String, default: '' } })
const parts = computed(() => {
  const out = []
  const src = props.text.replaceAll('{band}', props.band || 'Slow Ferry')
  let at = 0
  for (const m of src.matchAll(/\[\[(\w+)\|([^\]]+)\]\]|\*([^*]+)\*/g)) {
    if (m.index > at) out.push({ text: src.slice(at, m.index) })
    out.push(m[1] ? { term: m[1], text: m[2] } : { em: true, text: m[3] })
    at = m.index + m[0].length
  }
  if (at < src.length) out.push({ text: src.slice(at) })
  return out
})
</script>

<style scoped>
/* *words* in the text are what somebody wrote on the label with a marker */
em { font-family: var(--display); font-style: normal; font-size: 0.86em; }
.term { display: inline; padding: 0; border: 0; background: none; font: inherit; color: inherit; cursor: help; text-decoration: underline dotted var(--action); text-decoration-thickness: 2px; text-underline-offset: 4px; }
.note { padding: 14px 16px; font-size: 1rem; line-height: 1.45; }
.note b { display: block; font-size: 1.1rem; }
</style>
