<template>
  <div class="app" :class="route.name" :data-side="side">
    <header class="top">
      <gbh-hub-link :lang="settings.locale === 'bg' ? 'bg' : 'en'"></gbh-hub-link>
      <router-link to="/" class="brand" :aria-label="t('title')">
        <img :src="record" alt="" width="34" height="34" />
        <span class="display">{{ t('title') }}</span>
      </router-link>
      <nav class="tabs" :aria-label="t('nav.label')">
        <router-link v-for="n in nav" :key="n.name" :to="{ name: n.name }" :class="{ on: route.name === n.name }" :aria-current="route.name === n.name ? 'page' : null">
          <q-icon :name="n.icon" size="24px" /><span>{{ t('nav.' + n.name) }}</span>
        </router-link>
      </nav>
      <div class="lang" role="group" :aria-label="t('settings.language')">
        <button v-for="l in LOCALES" :key="l.id" type="button" :lang="l.id" :aria-label="`${l.short}, ${l.name}`" :aria-pressed="settings.locale === l.id" @click="settings.set({ locale: l.id })">{{ l.short }}</button>
      </div>
      <button class="icon-btn" type="button" :aria-label="t('settings.title')" @click="open = true"><q-icon name="tune" /></button>
    </header>
    <main><router-view /></main>
    <TapeBar v-if="tape.id && (route.name === 'home' || route.name === 'crate')" />
    <SettingsDialog v-model="open" />
  </div>
</template>

<script setup>
import { computed, ref, watchEffect } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { LOCALES } from '@/boot/i18n'
import { useSettings } from '@/stores/settings'
import { useGame } from '@/stores/game'
import { useTape } from '@/stores/tape'
import { homeSide } from '@/services/side'
import record from '@/assets/record.svg'
import TapeBar from '@/components/TapeBar.vue'
import SettingsDialog from '@/components/SettingsDialog.vue'

const { t } = useI18n()
const route = useRoute()
const settings = useSettings()
const game = useGame()
const tape = useTape()
const open = ref(false)
const nav = [
  { name: 'home', icon: 'album' },
  { name: 'story', icon: 'menu_book' },
  { name: 'studio', icon: 'graphic_eq' },
  { name: 'crate', icon: 'inventory_2' },
]
const side = computed(() => {
  if (route.name === 'story') return game.pov === 'danny' ? 'a' : 'b'
  if (route.name === 'studio' || route.name === 'crate') return route.name
  return homeSide.value
})
// the page scrollbar and the phone's status bar take the same colour
watchEffect(() => {
  document.documentElement.dataset.side = side.value
  document.querySelector('meta[name=theme-color]').content = settings.dark ? '#1a1038' : { a: '#ff9b21', b: '#9cc4ff', crate: '#4fd2c2', studio: '#cfc6ea' }[side.value]
})
</script>

<style lang="scss" scoped>
.top { display: flex; align-items: center; gap: 8px; padding: 10px 20px; min-height: 64px; }
.brand { display: flex; align-items: center; gap: 10px; color: inherit; text-decoration: none; font-size: 1.05rem; margin-right: auto; white-space: nowrap; }
.lang { display: flex; }
.lang button { border: 0; background: none; min-width: 40px; height: 44px; font-weight: 700; cursor: pointer; padding: 0 6px; font-size: 1rem; opacity: 0.75; }
.lang button[aria-pressed='true'] { opacity: 1; text-decoration: underline; text-decoration-thickness: 3px; text-underline-offset: 6px; }
.tabs a { color: inherit; text-decoration: none; font-weight: 700; display: flex; align-items: center; justify-content: center; }

@media (min-width: 900px) and (max-width: 1080px) { .top:has(gbh-hub-link:defined) .brand span { display: none; } }
@media (min-width: 900px) {
  .top { padding: 14px 32px; position: sticky; top: 0; z-index: 30; height: 72px; background: var(--ground); transition: background-color 0.45s; }
  .tabs { display: flex; gap: 4px; margin-right: 18px; }
  .tabs a { padding: 0 16px; height: 44px; border-radius: 4px; .q-icon { display: none; } }
  .tabs a:hover { background: color-mix(in srgb, currentColor 12%, transparent); }
  .tabs a.on { background: var(--ink); color: #fff; }
  .body--dark .tabs a.on { background: var(--side); color: var(--ink); }
}
@media (max-width: 899px) {
  /* in the studio every line of a phone screen goes to the instrument */
  .studio .top { display: contents; }
  .studio .top > :not(.tabs) { display: none; }
  main { padding-bottom: var(--nav-h); }
  .studio main { padding-bottom: 0; }
  .tabs {
    position: fixed; inset: auto 0 0; z-index: 50; display: grid; grid-template-columns: repeat(4, 1fr);
    height: var(--nav-h); padding-bottom: env(safe-area-inset-bottom); background: var(--ink); color: #fff;
  }
  .tabs a { flex-direction: column; gap: 1px; font-size: 0.875rem; color: #c9bff0; }
  .tabs a.on { color: var(--ink); background: var(--side); }
  .tabs a:focus-visible { outline-offset: -4px; }
}
@media (max-width: 420px) { .top { padding-inline: 14px 8px; gap: 2px; } .brand { font-size: 0.95rem; gap: 8px; } .lang button { min-width: 36px; padding: 0 4px; } }
@media (max-width: 440px) { .top:has(gbh-hub-link:defined) .brand span { display: none; } }
@media (max-width: 350px) { .brand span { display: none; } }
gbh-hub-link { flex: none; }
</style>
