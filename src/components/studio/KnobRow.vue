<template>
  <div class="knob">
    <span :id="id">{{ label }}</span><output>{{ show }}</output>
    <q-slider :model-value="value" :min="min" :max="max" :step="step"  class="tint" :style="{ '--tint': color ?? '#ff9b21' }" :aria-labelledby="id" track-size="6px" thumb-size="24px" @update:model-value="$emit('set', $event)" @change="$emit('end')" />
    <small v-if="hint">{{ hint }}</small>
  </div>
</template>

<script setup>
import { computed, useId } from 'vue'
const props = defineProps({ label: String, value: Number, min: { type: Number, default: 0 }, max: { type: Number, default: 1 }, step: { type: Number, default: 0.01 }, color: String, hint: String, plain: Boolean })
defineEmits(['set', 'end'])
const id = useId()
const show = computed(() => (props.plain ? Math.round(props.value * 100) / 100 : Math.round(props.value * 100)))
</script>

<style scoped>
.knob { display: grid; grid-template-columns: 1fr auto; font-weight: 600; line-height: 1.3; }
.knob output { font-variant-numeric: tabular-nums; }
.q-slider { grid-column: 1 / -1; padding: 0 12px; box-sizing: border-box; height: 40px; }
small { grid-column: 1 / -1; font-size: 0.9375rem; font-weight: 400; color: #c9bff0; margin-top: -4px; }
</style>
