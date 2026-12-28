<template>
  <!-- eslint-disable-next-line vue/no-v-html – our own drawings, no reader input -->
  <svg class="art" viewBox="-130 -310 260 310" aria-hidden="true" v-html="svg" />
</template>

<script setup>
import { computed } from 'vue'
import { person } from './draw'
const props = defineProps({ id: { type: String, required: true }, eyes: { type: String, default: 'open' }, mouth: { type: String, default: 'smile' } })
const svg = computed(() => person(props.id, 0, 0, 1, props.eyes, props.mouth))
</script>

<style scoped>
.art { display: block; width: 100%; }
</style>
