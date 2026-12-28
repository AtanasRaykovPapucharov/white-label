<template>
  <div v-if="game.save && game.content" class="read">
    <ChapterCard :chapter="game.chapter" :words="chapterWords" :at="game.save.scene" />

    <aside class="picture">
      <SceneArt :id="game.scene.art" :key="game.scene.art" :pov="game.pov" class="scene-art" />
      <FaderStrip :stats="game.save.stats" :delta="game.save.delta" :step="game.save.steps" />
    </aside>

    <article class="page paper" :key="game.save.scene + game.save.steps">
      <div class="chap">
        <span class="no display">{{ chapterNo(game.chapter.id, locale) }}</span>
        <span><b>{{ chapterWords.title }}, {{ lowerFirst(chapterWords.when) }}</b><br />{{ t('story.you.' + game.pov) }}</span>
        <button class="icon-btn" type="button" :aria-label="t('settings.sound')" :aria-pressed="settings.sound" @click="settings.set({ sound: !settings.sound })"><q-icon :name="settings.sound ? 'volume_up' : 'volume_off'" /></button>
      </div>

      <h1 ref="heading" class="display" tabindex="-1">{{ game.text.title }}</h1>
      <TrackBar v-if="game.scene.track" :song="gigSong" :mine="!!studio.bandTrack" class="gap" />

      <div class="prose">
        <RichText v-for="(p, i) in game.paragraphs" :key="i" :text="p" :terms="game.content.terms" :band="game.save.band" />
      </div>

      <!-- the reader names the band -->
      <form v-if="game.scene.input && !game.save.band" class="ask" @submit.prevent="setBand(bandName)">
        <label for="band">{{ game.text.input }}</label>
        <div class="line"><input id="band" v-model="bandName" class="field" maxlength="28" autocomplete="off" :placeholder="t('story.bandPlaceholder')" /><button class="btn" type="submit" :disabled="!bandName.trim()">{{ t('common.ok') }}</button></div>
        <p>{{ t('story.bandSuggest') }}</p>
        <div class="names"><button v-for="n in ['Slow Ferry', 'Polar Night', 'N38', 'Two N’s']" :key="n" type="button" class="btn btn--line btn--small" @click="setBand(n)">{{ n }}</button></div>
      </form>

      <!-- a hands-on moment -->
      <section v-else-if="game.scene.test && !game.save.result" class="play">
        <component :is="game.scene.test.game === 'echo' ? EchoGame : BeatmatchGame" :key="game.save.scene" :hard="!!game.scene.test.hard" :sound="settings.sound" @started="busy = true" @done="done" />
        <button class="link" type="button" @click="chance">{{ t('game.chance') }}</button>
        <small>{{ t('game.chanceHint') }}</small>
      </section>

      <section v-else-if="game.save.result" ref="outcome" class="result" tabindex="-1">
        <h2><q-icon :name="game.save.result === 'win' ? 'check_circle' : 'waves'" size="28px" />{{ t(game.save.result === 'win' ? 'game.won' : 'game.lost') }}</h2>
        <RichText :text="game.text[game.save.result]" :terms="game.content.terms" :band="game.save.band" class="prose" />
        <button class="btn wide" type="button" @click="game.goOn()">{{ t('story.next') }}</button>
      </section>

      <button v-else-if="game.scene.next" class="btn wide" type="button" @click="game.goOn()">{{ t('story.next') }}</button>

      <template v-else-if="game.choices.length">
        <router-link v-if="game.scene.studio && !studio.library.length" to="/studio" class="to-studio"><q-icon name="graphic_eq" size="28px" /><span>{{ t('story.makeTrack') }}</span></router-link>
        <h2 class="what">{{ t('story.choose') }}</h2>
        <ul class="choices">
          <li v-for="c in game.choices" :key="c.id">
            <button v-if="c.open" type="button" class="choice" @click="game.choose(c.id)"><i class="spindle" aria-hidden="true" /><span>{{ game.text.choices[c.id] }}</span></button>
            <div v-else class="choice shut"><q-icon name="lock" size="22px" /><span>{{ game.text.choices[c.id] }}<small>{{ game.text.locked[c.id] }}</small></span></div>
          </li>
        </ul>
      </template>

      <EndingPanel v-if="game.scene.ending" />
    </article>
  </div>
  <p v-else class="wait">{{ t('story.loading') }}</p>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useGame } from '@/stores/game'
import { useStudio } from '@/stores/studio'
import { useSettings } from '@/stores/settings'
import { PRESETS } from '@/studio/presets'
import { audio, play, stopFor } from '@/studio/engine'
import { chapterNo } from '@/services/labels'
import SceneArt from '@/components/art/SceneArt.vue'
import FaderStrip from '@/components/game/FaderStrip.vue'
import RichText from '@/components/game/RichText.vue'
import TrackBar from '@/components/game/TrackBar.vue'
import ChapterCard from '@/components/game/ChapterCard.vue'
import EndingPanel from '@/components/game/EndingPanel.vue'
import BeatmatchGame from '@/components/game/BeatmatchGame.vue'
import EchoGame from '@/components/game/EchoGame.vue'

const { t, locale } = useI18n()
const game = useGame()
const studio = useStudio()
const settings = useSettings()
const heading = ref(null)
const outcome = ref(null)
const bandName = ref('')
const busy = ref(false)
const house = PRESETS.house()

if (!game.save) game.begin()
watch(locale, (l) => game.loadText(l), { immediate: true })

const chapterWords = computed(() => game.content.chapters[game.chapter.id])
const gigSong = computed(() => studio.bandTrack ?? house)
// „Уикът, октомври 1993“ but “The Wick, October 1993”
const lowerFirst = (s) => (locale.value === 'en' ? s : s.charAt(0).toLowerCase() + s.slice(1))

/* ---------- moving through the book ---------- */
// (steps change only when the page turns – not after a mini game or naming the band)
watch(() => game.save?.steps, () => {
  busy.value = false
  window.scrollTo({ top: 0 })
  nextTick(() => heading.value?.focus({ preventScroll: true }))
})
function setBand(name) {
  if (name.trim()) game.nameBand(name)
}
function done(won) {
  busy.value = false
  game.finishTest(won)
  nextTick(() => {
    outcome.value?.focus({ preventScroll: true })
    outcome.value?.scrollIntoView({ block: 'center' })
  })
}
const chance = () => done(Math.random() < 0.3 + game.save.stats.sound * 0.06)

/* ---------- the music behind the words ---------- */
let nowPlaying = ''
function score() {
  const s = game.scene
  const want = !settings.sound || busy.value || !s ? '' : s.track ? 'gig:' + gigSong.value.id : (s.mood ?? '')
  if (want === nowPlaying) return
  nowPlaying = want
  if (!want) return stopFor('story', 1.2)
  if (s.track) play(gigSong.value, { owner: 'story', level: 0.75 })
  else play(PRESETS[s.mood](), { owner: 'story', level: 0.42, tone: -0.32 })
}
watch(() => [game.save?.scene, settings.sound, busy.value, gigSong.value.id], score)
const wake = () => settings.sound && audio()
onMounted(() => {
  window.addEventListener('pointerdown', wake, { once: true })
  score()
})
onBeforeUnmount(() => {
  window.removeEventListener('pointerdown', wake)
  stopFor('story', 0.8)
})
</script>

<style lang="scss" scoped>
.wait { padding: 20vh 20px; text-align: center; font-size: 1.2rem; }
.picture { display: flex; flex-direction: column; }
.scene-art { height: 42svh; min-height: 250px; max-height: 420px; animation: ink 0.5s; }
@keyframes ink { from { opacity: 0; } }
.page { position: relative; padding: 20px 20px 40px; border-radius: 0; }
.chap { display: flex; align-items: center; gap: 12px; line-height: 1.25; margin-bottom: 22px; > :nth-child(2) { flex: 1; } }
.no { width: 54px; height: 54px; border-radius: 50%; display: grid; place-items: center; background: var(--side); color: #1a1038; font-size: 1.1rem; flex: none; }
h1 { font-size: clamp(1.9rem, 7.6vw, 3.1rem); outline: none !important; margin-bottom: 18px; overflow-wrap: break-word; }
.gap { margin-bottom: 20px; }
.prose { font-family: var(--prose); font-size: var(--prose-size); line-height: 1.62; hanging-punctuation: first; }
div.prose > :deep(p + p) { margin-top: 0.85em; }
.page > .btn, .page > h2, .choices { margin-top: 28px; }
.what { font: 800 1.125rem var(--ui); }
.choices { list-style: none; padding: 0; margin-top: 12px; display: grid; gap: 10px; }
.choice { display: flex; align-items: center; gap: 14px; width: 100%; min-height: 62px; padding: 12px 16px; border: 2px solid var(--line); border-radius: 4px; background: var(--paper); color: var(--text); text-align: left; font-size: 1.125rem; font-weight: 600; line-height: 1.32; cursor: pointer; transition: background-color 0.12s, transform 0.08s; }
.spindle { flex: none; width: 24px; height: 24px; border-radius: 50%; background: radial-gradient(circle, var(--paper) 0 18%, var(--ink) 20% 24%, var(--side) 26% 52%, var(--ink) 54%); .body--dark & { background: radial-gradient(circle, var(--ink) 0 18%, var(--side) 20%); } }
@media (hover: hover) { button.choice:hover { background: var(--side); color: #1a1038; border-color: #1a1038; } }
button.choice:active { transform: translateY(2px); }
.shut { cursor: default; border-style: dashed; color: var(--text-2); background: var(--paper-2); font-weight: 500; }
.shut small { display: block; font-size: 1rem; font-weight: 700; margin-top: 2px; color: var(--text); }
.wide { width: 100%; min-height: 60px; font-size: 1.15rem; }

.ask { margin-top: 28px; label { display: block; font-weight: 800; font-size: 1.25rem; margin-bottom: 10px; } p { margin: 14px 0 8px; } }
.line { display: flex; gap: 8px; }
.names { display: flex; flex-wrap: wrap; gap: 8px; .btn { color: var(--text); } }
.play { margin-top: 28px; background: #1a1038; color: #fff; padding: 20px 18px; border-radius: 4px; }
.play :deep(h2) { font: 800 1.35rem/1.2 var(--ui); margin-bottom: 8px; }
.play :deep(p) { line-height: 1.5; margin-bottom: 16px; }
.play :deep(.btn:not(.btn--line)) { width: 100%; background: #ff4f8b; border-color: #ff4f8b; color: #1a1038; }
.play .link { margin-top: 12px; padding-bottom: 2px; color: #fff; }
.play small { display: block; font-size: 1rem; color: #c9bff0; }
.result { outline: none !important; margin-top: 28px; padding-top: 22px; border-top: 3px solid var(--line); h2 { font: 800 1.35rem var(--ui); display: flex; align-items: center; gap: 8px; margin-bottom: 8px; } .btn { margin-top: 24px; } }
.to-studio { display: flex; align-items: center; gap: 12px; margin-top: 26px; padding: 14px 16px; background: #ff4f8b; color: #1a1038; font-weight: 750; font-size: 1.125rem; border-radius: 4px; }

@media (min-width: 900px) {
  .read { display: grid; grid-template-columns: minmax(0, 0.85fr) minmax(0, 1fr); align-items: start; }
  .picture { position: sticky; top: 72px; height: calc(100vh - 72px); }
  .scene-art { flex: 1; height: auto; max-height: none; min-height: 0; }
  .page { min-height: calc(100vh - 72px); padding: 44px clamp(40px, 5vw, 88px) 80px; > * { max-width: 640px; } }
  .chap { margin-bottom: 40px; }
  .prose { font-size: calc(var(--prose-size) * 1.08); }
}
</style>
