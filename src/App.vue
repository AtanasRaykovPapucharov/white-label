<template>
  <router-view />
</template>

<script setup>
import { onMounted } from 'vue'

onMounted(() => {
  const splash = document.getElementById('splash') // index.html
  if (!splash) return
  splash.style.opacity = 0
  setTimeout(() => splash.remove(), 300)
})
</script>
