<template>
  <button type="button" class="strip" :aria-label="aria" @click="open = true">
    <span v-for="k in STATS" :key="k" class="ch" :class="k">
      <span class="nm">{{ t('stats.' + k) }}<b v-if="delta?.[k]" :key="step" class="d">{{ delta[k] > 0 ? '+' : '−' }}{{ Math.abs(delta[k]) }}</b></span>
      <span class="leds"><i v-for="n in STAT_MAX" :key="n" :class="{ on: n <= stats[k] }" /></span>
    </span>
  </button>
  <q-dialog v-model="open">
    <div class="sheet">
      <button class="icon-btn" type="button" :aria-label="t('common.close')" @click="open = false"><q-icon name="close" /></button>
      <h2 class="display">{{ t('stats.title') }}</h2>
      <p class="intro">{{ t('stats.intro') }}</p>
      <div class="desk">
        <div v-for="k in STATS" :key="k" class="lane">
          <span class="slot"><span class="cap" :class="k" :style="{ bottom: stats[k] * 9 + '%' }" /></span>
          <b>{{ stats[k] }}</b>
        </div>
      </div>
      <dl>
        <div v-for="k in STATS" :key="k"><dt><i :class="k" />{{ t('stats.' + k) }}</dt><dd>{{ t(`stats.${k}Text`) }}</dd></div>
      </dl>
    </div>
  </q-dialog>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { STATS, STAT_MAX } from '@/story/book'
const props = defineProps({ stats: { type: Object, required: true }, delta: { type: Object, default: null }, step: { type: Number, default: 0 } })
const { t } = useI18n()
const open = ref(false)
const aria = computed(() => `${t('stats.title')}: ` + STATS.map((k) => `${t('stats.' + k)} ${props.stats[k]}`).join(', '))
</script>

<style lang="scss" scoped>
.strip { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; width: 100%; padding: 12px 20px 14px; border: 0; background: #1a1038; color: #fff; text-align: left; cursor: pointer; }
.strip:hover { background: #2a1c55; }
.nm { display: flex; justify-content: space-between; gap: 4px; font-weight: 650; font-size: 0.9375rem; line-height: 1.2; margin-bottom: 6px; white-space: nowrap; }
.d { font-weight: 800; animation: pop 0.5s cubic-bezier(0.2, 1.6, 0.4, 1); }
@keyframes pop { from { transform: scale(2.2); } }
.leds { display: grid; grid-template-columns: repeat(10, 1fr); gap: 2px; }
.leds i { height: 12px; background: #45327f; transition: background-color 0.35s; }
.love { --c: #ff6f9f; } .sound { --c: #4fd2c2; } .crew { --c: #ff9b21; } .hype { --c: #ffe05e; }
.leds i.on { background: var(--c); }
.d { color: var(--c); }
@media (max-width: 420px) { .strip { gap: 10px; padding-inline: 12px; } .nm { font-size: 0.875rem; } }

.intro { margin: 10px 0 18px; line-height: 1.5; }
.desk { display: grid; grid-template-columns: repeat(4, 1fr); background: #1a1038; color: #fff; padding: 20px 10px 14px; }
.lane { display: grid; justify-items: center; gap: 8px; }
.slot { position: relative; width: 6px; height: 130px; background: #45327f; }
.cap { position: absolute; left: 50%; width: 44px; height: 20px; margin-left: -22px; background: linear-gradient(var(--c) 44%, #1a1038 44% 56%, var(--c) 56%); }
dl { margin: 18px 0 0; display: grid; gap: 10px; }
dt { font-weight: 750; display: flex; align-items: center; gap: 8px; }
dt i { width: 14px; height: 14px; background: var(--c); border: 1px solid #1a1038; }
dd { margin: 0; line-height: 1.4; }
</style>
