<template>
  <!-- eslint-disable-next-line vue/no-v-html – our own drawings, no reader input -->
  <svg class="art" viewBox="0 0 800 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true" v-html="svg" />
</template>

<script setup>
import { computed } from 'vue'
import { sceneArt } from './draw'
const props = defineProps({ id: { type: String, required: true }, pov: { type: String, default: 'danny' } })
const svg = computed(() => sceneArt(props.id, props.pov))
</script>

<style scoped>
.art { display: block; width: 100%; height: 100%; }
</style>
