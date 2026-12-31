<template>
  <q-dialog v-model="open">
    <div class="sheet book" role="dialog" aria-labelledby="nb-title">
      <header class="sheet-head"><h2 id="nb-title" class="display">{{ t('notebook.title') }}</h2><button class="icon-btn" type="button" :aria-label="t('common.close')" @click="open = false"><q-icon name="close" /></button></header>

      <h3>{{ t('notebook.secrets') }}</h3>
      <p v-if="!game.secrets.length" class="none">{{ t('notebook.noSecrets') }}</p>
      <ul v-else class="secrets">
        <li v-for="s in game.secrets" :key="s.id" :class="{ open: s.open }"><q-icon :name="s.open ? 'lock' : 'check'" size="20px" /><span>{{ game.content.secrets[s.id][s.s] }}</span></li>
      </ul>

      <h3>{{ t('notebook.soFar') }}</h3>
      <ol class="log">
        <li v-for="(e, i) in entries" :key="i" :class="e.pov">
          <details>
            <summary><b>{{ e.title }}</b><span v-if="e.did">{{ e.did }}</span></summary>
            <RichText v-for="(p, k) in e.text" :key="k" :text="p" :terms="game.content.terms" :band="game.save.band" />
          </details>
        </li>
      </ol>
      <p v-if="!entries.length" class="none">{{ t('notebook.empty') }}</p>
    </div>
  </q-dialog>
</template>

<script setup>
/* The reading so far: what is still hidden from whom, and every page with what was
   chosen on it. For somebody who comes back after a week. */
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useGame } from '@/stores/game'
import { povOf } from '@/story/book'
import RichText from './RichText.vue'

const open = defineModel({ type: Boolean })
const { t } = useI18n()
const game = useGame()
const entries = computed(() =>
  (game.save?.log ?? [])
    .filter((e) => game.content.scenes[e.s])
    .map((e) => {
      const s = game.content.scenes[e.s]
      // paragraphs that depend on earlier choices may have read differently then, so they are left out
      return { title: s.title, pov: povOf(e.s), did: e.c ? s.choices?.[e.c] : e.r ? s[e.r] : '', text: s.text.filter((p) => typeof p === 'string') }
    })
    .reverse(),
)
</script>

<style lang="scss" scoped>
.book { width: min(620px, 100vw - 24px); }
h3 { font: 800 1.125rem var(--ui); margin: 18px 0 8px; }
.none { line-height: 1.5; color: var(--text-2); }
ul, ol { list-style: none; margin: 0; padding: 0; }
.secrets li { display: flex; gap: 10px; padding: 9px 0; line-height: 1.4; border-bottom: 1px solid var(--hair); .q-icon { flex: none; margin-top: 1px; color: var(--text-2); } }
.secrets .open { font-weight: 650; .q-icon { color: var(--action); } }
.log li { border-left: 8px solid #ff9b21; margin-bottom: 4px; background: var(--paper-2); }
.log .sunna { border-color: #9cc4ff; }
summary { padding: 10px 14px; cursor: pointer; line-height: 1.35; min-height: 44px; list-style: none; b { display: block; } span { color: var(--text-2); } }
summary::-webkit-details-marker { display: none; }
details p { font-family: var(--prose); line-height: 1.55; padding: 0 14px 10px; }
</style>
