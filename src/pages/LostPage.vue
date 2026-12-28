<template>
  <div class="wrap lost">
    <h1 class="display">{{ t('error.title') }}</h1>
    <p>{{ t('error.text') }}</p>
    <router-link class="btn" to="/">{{ t('error.home') }}</router-link>
  </div>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
</script>

<style scoped>
.lost { padding: 12vh 0; display: grid; gap: 18px; justify-items: start; }
h1 { font-size: clamp(2.2rem, 8vw, 4.5rem); }
</style>
