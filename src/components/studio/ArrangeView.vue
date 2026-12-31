<template>
  <div class="arr">
    <div>
      <p class="say">{{ t('studio.arrangeText') }}</p>
      <div class="bars">
        <button v-for="(p, i) in song.chain" :key="i" type="button" class="bar" :class="['p' + p, { now: bar === i }]" :aria-pressed="at === i" :aria-label="`${i + 1} ${PATTERNS[p]}: ${t('studio.pattern', { n: PATTERNS[p] })}`" @click="choose(i)">
          <small>{{ i + 1 }}</small> <span class="display">{{ PATTERNS[p] }}</span>
          <span class="who" aria-hidden="true"><i v-for="q in parts" :key="q.id" :class="{ out: !sounds(i, q) }" /></span>
        </button>
        <button v-if="song.chain.length < MAX_BARS" type="button" class="bar add" :aria-label="t('studio.addBar')" @click="add"><q-icon name="add" size="30px" /></button>
      </div>
      <p class="sum">{{ t('studio.bars', { n: song.chain.length, t: clock(songSeconds(song)) }) }}</p>
    </div>

    <div>
      <section class="one" aria-live="polite">
        <h2>{{ t('studio.bar', { n: at + 1 }) }}</h2>
        <div class="row">
          <button v-for="(p, i) in PATTERNS" :key="p" type="button" class="pat display" :class="'p' + i" :aria-label="t('studio.pattern', { n: p })" :aria-pressed="song.chain[at] === i" @click="change({ pattern: i })">{{ p }}</button>
        </div>
        <div class="parts">
          <button v-for="q in parts" :key="q.id" type="button" :style="{ '--c': q.color }" :aria-pressed="!(song.cuts[at] & bit(q))" @click="change({ flip: bit(q) })">{{ t('studio.parts.' + q.id) }}</button>
        </div>
        <div class="row acts">
          <button type="button" class="chip" @click="$emit('from', at)"><q-icon name="play_arrow" size="22px" />{{ t('studio.playFrom') }}</button>
          <button type="button" class="chip" :disabled="song.chain.length >= MAX_BARS" @click="copy"><q-icon name="content_copy" size="20px" />{{ t('studio.copyBar') }}</button>
          <button type="button" class="chip" :disabled="song.chain.length < 2" @click="remove"><q-icon name="delete" size="22px" />{{ t('common.delete') }}</button>
        </div>
      </section>
      <h2 class="tpl">{{ t('studio.templates') }}</h2>
      <div class="row acts">
        <button v-for="l in LENGTHS" :key="l" type="button" class="chip" @click="lay(l)">{{ t(`studio.make.${l}`) }}</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useStudio } from '@/stores/studio'
import { MAX_BARS, PARTS, PATTERNS, TRACK, partsOf, songSeconds } from '@/studio/model'
import { LENGTHS, shapeOf } from '@/studio/ideas'
import { clock } from '@/services/labels'
defineProps({ bar: { type: Number, default: -1 } })
defineEmits(['from'])
const { t } = useI18n()
const studio = useStudio()
const song = computed(() => studio.song)
const parts = computed(() => partsOf(song.value))
const bit = (part) => 1 << PARTS.indexOf(part)
const picked = ref(0)
const at = computed(() => Math.min(picked.value, song.value.chain.length - 1))

/** Is the part heard in this bar: written in the pattern and not taken out? */
function sounds(i, part) {
  if (song.value.cuts[i] & bit(part)) return false
  const p = song.value.patterns[song.value.chain[i]]
  return part.tracks.some((id) => p[id].some((v) => (TRACK[id].type === 'drum' ? v > 0 : v >= 0)))
}
const both = () => song.value.chain.map((p, i) => [p, song.value.cuts[i] ?? 0])
const lay2 = (list) => studio.setChain(list.map((x) => x[0]), list.map((x) => x[1]))
const choose = (i) => (picked.value = i)
function change({ pattern, flip }) {
  const list = both()
  if (pattern !== undefined) list[at.value][0] = pattern
  if (flip) list[at.value][1] ^= flip
  lay2(list)
}
function copy() {
  const list = both()
  list.splice(at.value + 1, 0, [...list[at.value]])
  lay2(list)
  picked.value = at.value + 1
}
function remove() {
  const list = both()
  list.splice(at.value, 1)
  lay2(list)
}
function add() {
  lay2([...both(), both().at(-1)])
  picked.value = song.value.chain.length - 1
}
function lay(name) {
  const s = shapeOf(name)
  studio.setChain(s.chain, s.cuts)
  picked.value = 0
}
</script>

<style lang="scss" scoped>
.arr { display: grid; gap: 22px; }
.say { line-height: 1.5; margin-bottom: 14px; color: #c9bff0; }
.bars { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
.bar { position: relative; height: 74px; border: 0; border-radius: 3px; color: #1a1038; cursor: pointer; font-size: 1.5rem; display: grid; place-items: center; padding: 0 0 12px; }
.bar small { position: absolute; top: 4px; left: 8px; font: 700 0.9375rem var(--ui); }
.who { position: absolute; inset: auto 6px 6px; display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 2px; i { height: 9px; background: #1a1038; } .out { opacity: 0.16; } }
.p0 { background: #ff9b21; } .p1 { background: #ff6f9f; } .p2 { background: #9cc4ff; } .p3 { background: #4fd2c2; }
.bar[aria-pressed='true'] { outline: 3px solid #fff; outline-offset: 2px; }
.now::after { content: ''; position: absolute; inset: 0; background: #fff; opacity: 0.45; border-radius: 3px; }
.add { background: none; border: 2px dashed #7a68b4; color: #fff; padding: 0; }
.sum { margin-top: 10px; font-weight: 700; }
.one { background: #281a52; padding: 16px; border-radius: 4px; }
h2 { font: 800 1.2rem var(--ui); margin-bottom: 12px; }
.tpl { margin-top: 22px; }
.row { display: flex; flex-wrap: wrap; gap: 8px; }
.pat { flex: 1; height: 52px; border: 0; border-radius: 4px; color: #1a1038; font-size: 1.2rem; cursor: pointer; opacity: 0.42; &[aria-pressed='true'] { opacity: 1; outline: 3px solid #fff; outline-offset: 1px; } }
.parts { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin: 12px 0; button { min-height: 48px; border: 2px solid var(--c); border-radius: 4px; background: none; color: #fff; font-weight: 700; cursor: pointer; text-decoration: line-through; } [aria-pressed='true'] { background: var(--c); color: #1a1038; text-decoration: none; } }
.chip { display: inline-flex; align-items: center; gap: 6px; min-height: 46px; padding: 0 14px; border: 2px solid #7a68b4; border-radius: 4px; background: none; color: #fff; font-weight: 650; cursor: pointer; &[disabled] { opacity: 0.4; cursor: default; } }
@media (hover: hover) { .chip:not([disabled]):hover { background: #45327f; } }
@media (min-width: 900px) { .arr { grid-template-columns: 1.4fr 1fr; gap: 48px; align-items: start; } .bars { grid-template-columns: repeat(8, 1fr); } }
</style>
