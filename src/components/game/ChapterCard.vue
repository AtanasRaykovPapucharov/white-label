<template>
  <transition name="card">
    <button v-if="show" type="button" class="card" :class="chapter.pov" @click="show = false">
      <span class="disc" aria-hidden="true"><span class="no display">{{ chapterNo(chapter.id, locale) }}</span></span>
      <span class="who">{{ t('story.you.' + chapter.pov) }}</span>
      <span class="display ttl">{{ words.title }}</span>
      <span class="when">{{ words.when }}</span>
    </button>
  </transition>
</template>

<script setup>
import { onBeforeUnmount, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { chapterNo } from '@/services/labels'
const props = defineProps({ chapter: { type: Object, required: true }, words: { type: Object, required: true }, at: { type: String, required: true } })
const { t, locale } = useI18n()
const show = ref(false)
let timer = 0
watch(() => props.at, (id) => {
  clearTimeout(timer)
  show.value = id === props.chapter.start
  if (show.value) timer = setTimeout(() => (show.value = false), 2600)
}, { immediate: true })
onBeforeUnmount(() => clearTimeout(timer))
</script>

<style lang="scss" scoped>
.card { position: fixed; inset: 0; z-index: 100; border: 0; display: grid; place-content: center; justify-items: center; gap: 4px; text-align: center; color: #1a1038; cursor: pointer; padding: 20px; }
.danny { background: #ff9b21; }
.sunna { background: #9cc4ff; }
.disc { width: min(52vw, 260px); aspect-ratio: 1; border-radius: 50%; display: grid; place-items: center; margin-bottom: 26px; background: radial-gradient(circle, #fff 0 38%, #1a1038 38.5% 50%, #3a2170 50% 51%, #1a1038 51% 58%, #3a2170 58% 59%, #1a1038 59% 66%, #3a2170 66% 67%, #1a1038 67%); animation: flip 0.9s cubic-bezier(0.3, 0, 0.2, 1); }
@keyframes flip { from { transform: perspective(900px) rotateY(-180deg); } }
.no { font-size: 1.9rem; }
.who { font-size: 1.25rem; font-weight: 650; }
.ttl { font-size: clamp(2.4rem, 9vw, 5rem); }
.when { font-size: 1.25rem; }
.card-leave-active { transition: opacity 0.35s; }
.card-leave-to { opacity: 0; }
</style>
