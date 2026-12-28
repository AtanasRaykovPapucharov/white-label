<template>
  <div>
    <p class="say">{{ t('studio.arrangeText') }}</p>
    <div class="bars">
      <button v-for="(p, i) in studio.song.chain" :key="i" type="button" class="bar" :class="['p' + p, { now: bar === i }]" :aria-label="`${i + 1} ${PATTERNS[p]}: ${t('studio.pattern', { n: PATTERNS[p] })}`" @click="cycle(i)">
        <small>{{ i + 1 }}</small> <span class="display">{{ PATTERNS[p] }}</span>
      </button>
      <button v-if="studio.song.chain.length < MAX_BARS" type="button" class="bar add" :aria-label="t('studio.addBar')" @click="add"><q-icon name="add" size="30px" /></button>
    </div>
    <div class="acts">
      <b>{{ t('studio.bars', { n: studio.song.chain.length, t: clock(songSeconds(studio.song)) }) }}</b>
      <button type="button" class="chip" :disabled="studio.song.chain.length < 2" @click="studio.setChain(studio.song.chain.slice(0, -1))">{{ t('studio.removeBar') }}</button>
    </div>
    <h2>{{ t('studio.templates') }}</h2>
    <div class="acts">
      <button v-for="(c, k) in TEMPLATES" :key="k" type="button" class="chip" @click="studio.setChain(c)">{{ t('studio.' + k) }}</button>
    </div>
  </div>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import { useStudio } from '@/stores/studio'
import { MAX_BARS, PATTERNS, songSeconds } from '@/studio/model'
import { clock } from '@/services/labels'
defineProps({ bar: { type: Number, default: -1 } })
const { t } = useI18n()
const studio = useStudio()
const TEMPLATES = {
  tplBuild: [3, 3, 0, 0, 0, 1, 1, 2],
  tplClub: [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 1, 2, 1, 2, 0, 0],
  tplSong: [3, 3, 0, 1, 0, 1, 2, 2, 0, 1, 3, 3, 2, 2, 2, 3],
}
const cycle = (i) => studio.setChain(studio.song.chain.map((p, k) => (k === i ? (p + 1) % PATTERNS.length : p)))
const add = () => studio.setChain([...studio.song.chain, studio.song.chain.at(-1)])
</script>

<style lang="scss" scoped>
.say { line-height: 1.5; margin-bottom: 16px; color: #c9bff0; }
.bars { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
.bar { position: relative; height: 72px; border: 0; border-radius: 3px; color: #1a1038; cursor: pointer; font-size: 1.6rem; display: grid; place-items: center; }
.bar small { position: absolute; top: 4px; left: 8px; font: 700 0.9375rem var(--ui); }
.p0 { background: #ff9b21; } .p1 { background: #ff6f9f; } .p2 { background: #9cc4ff; } .p3 { background: #4fd2c2; }
.now { outline: 4px solid #fff; outline-offset: -4px; }
.add { background: none; border: 2px dashed #7a68b4; color: #fff; }
.acts { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; margin-top: 14px; }
h2 { font: 800 1.2rem var(--ui); margin-top: 28px; }
.chip { min-height: 46px; padding: 0 16px; border: 2px solid #7a68b4; border-radius: 4px; background: none; color: #fff; font-weight: 650; cursor: pointer; &:hover { background: #45327f; } &[disabled] { opacity: 0.4; } }
@media (min-width: 900px) { .bars { grid-template-columns: repeat(8, 1fr); } .bar { height: 92px; } }
</style>
