<template>
  <div>
    <section class="hero">
      <div class="record"><RecordDeck :side="homeSide" /></div>
      <div class="wrap words">
        <h1 class="display" :class="locale">{{ t('title') }}</h1>
        <p class="tag">{{ t('tagline') }}</p>
        <div class="go">
          <button class="btn main" type="button" @click="start">
            <q-icon name="play_arrow" size="26px" />{{ running ? t('home.resume', { scene: sceneTitle }) : game.readings ? t('home.again') : t('home.start') }}
          </button>
          <button class="btn btn--line" type="button" @click="homeSide = homeSide === 'a' ? 'b' : 'a'"><q-icon name="flip_camera_android" size="22px" />{{ t('home.flip') }}</button>
        </div>
        <div class="who" aria-live="polite">
          <h2 class="display">{{ t(`home.${homeSide}.name`) }}</h2>
          <p>{{ t(`home.${homeSide}.text`) }}</p>
          <p class="hint">{{ t('home.spin') }}</p>
        </div>
      </div>
    </section>

    <section class="tracks paper-band">
      <div class="wrap">
        <h2 class="display">{{ t('home.tracklist') }}</h2>
        <p class="lead">{{ t('home.tracklistText') }}</p>
        <div v-if="game.content" class="sides">
          <ol v-for="p in ['danny', 'sunna']" :key="p" :class="p">
            <li v-for="c in CHAPTERS.filter((x) => x.pov === p)" :key="c.id">
              <component :is="open(c) ? 'button' : 'div'" class="line" :type="open(c) ? 'button' : null" @click="open(c) && replay(c)">
                <span class="no display">{{ chapterNo(c.id, locale) }}</span>
                <span class="name"><b>{{ game.content.chapters[c.id].title }}</b><small>{{ game.content.chapters[c.id].when }}</small></span>
                <span v-if="open(c)" class="act"><q-icon name="play_circle" size="28px" /><span class="sr">{{ t('home.replay') }}</span></span>
                <span v-else class="act dim"><q-icon name="lock" size="20px" /><span class="sr">{{ t('home.locked') }}</span></span>
              </component>
            </li>
          </ol>
        </div>
      </div>
    </section>

    <section class="cast">
      <div class="wrap">
        <h2 class="display">{{ t('home.cast') }}</h2>
        <ul>
          <li v-for="p in people" :key="p.id" :style="{ background: p.color }">
            <PersonArt :id="p.id" :eyes="p.eyes" />
            <div><h3 class="display">{{ t(`home.people.${p.id}.name`) }}</h3><p>{{ t(`home.people.${p.id}.text`) }}</p></div>
          </li>
        </ul>
      </div>
    </section>

    <section class="make">
      <div class="wrap grid">
        <div>
          <h2 class="display">{{ t('home.studioTitle') }}</h2>
          <p class="lead">{{ t('home.studioText') }}</p>
          <router-link class="btn pink" to="/studio">{{ t('home.studioCta') }}</router-link>
        </div>
        <div>
          <h3>{{ t('home.listen') }}</h3>
          <HouseTracks />
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { useGame } from '@/stores/game'
import { homeSide } from '@/services/side'
import { chapterNo } from '@/services/labels'
import { CHAPTERS } from '@/story/book'
import RecordDeck from '@/components/RecordDeck.vue'
import PersonArt from '@/components/art/PersonArt.vue'
import HouseTracks from '@/components/HouseTracks.vue'

const { t, locale } = useI18n()
const router = useRouter()
const game = useGame()
watch(locale, (l) => game.loadText(l), { immediate: true })

const people = [
  { id: 'danny', color: '#ff9b21', eyes: 'closed' },
  { id: 'sunna', color: '#9cc4ff' },
  { id: 'moss', color: '#4fd2c2' },
  { id: 'priya', color: '#ff7fab' },
]
const running = computed(() => !!game.save && !game.scene.ending)
const sceneTitle = computed(() => game.text?.title ?? '…')
const open = (c) => game.reached.includes(c.id)
function start() {
  if (!running.value) game.begin()
  router.push('/story')
}
function replay(c) {
  game.goTo(c.id)
  router.push('/story')
}
</script>

<style lang="scss" scoped>
.hero { position: relative; overflow: hidden; }
/* the empty space beside the words must not cover the record */
.words { position: relative; pointer-events: none; > *, .btn { pointer-events: auto; } > .go { pointer-events: none; } }
h1 { font-size: clamp(3.2rem, 17vw, 8rem); line-height: 0.95; max-width: min-content; &.es { font-size: clamp(2.8rem, 14.5vw, 7rem); } }
.tag { font-size: 1.25rem; line-height: 1.4; margin: 14px 0 22px; max-width: 34ch; font-weight: 500; }
.go { display: flex; flex-wrap: wrap; gap: 10px; }
.main { min-height: 60px; font-size: 1.2rem; }
.who { margin: 34px 0 40px; max-width: 42ch; h2 { font-size: 1.5rem; margin-bottom: 6px; } p { line-height: 1.5; } }
.hint { margin-top: 10px !important; font-weight: 600; }
section h2 { font-size: clamp(2rem, 5.5vw, 3.4rem); }
.lead { font-size: 1.2rem; line-height: 1.5; margin: 12px 0 26px; max-width: 56ch; }

@media (max-width: 899px) {
  .hero { padding-top: 74vw; }
  .record { position: absolute; width: 104vw; top: -32vw; right: -30vw; }
  .go .btn { width: 100%; }
}
@media (min-width: 900px) {
  .hero { min-height: min(820px, calc(100vh - 72px)); display: grid; align-items: center; }
  .record { position: absolute; width: min(62vw, 960px); right: -9vw; top: 50%; translate: 0 -50%; }
  h1 { font-size: clamp(5rem, 8.8vw, 9.4rem); line-height: 0.9; margin-left: -0.04em; &.es { font-size: clamp(4.2rem, 7.4vw, 7.9rem); } }
  .tag { font-size: 1.4rem; max-width: 30ch; }
  .words { padding-block: 40px; width: min(1240px, 100% - 64px); }
  .who { max-width: 36ch; }
}

.paper-band { background: var(--paper); color: var(--text); padding: 64px 0 72px; }
.sides { display: grid; gap: 28px; }
ol { list-style: none; margin: 0; padding: 0; border-top: 3px solid var(--line); }
.line { display: grid; grid-template-columns: 76px 1fr 40px; gap: 16px; align-items: center; width: 100%; padding: 12px 0; border: 0; border-bottom: 1px solid var(--hair); background: none; text-align: left; color: inherit; min-height: 76px; }
button.line { cursor: pointer; }
button.line:hover .no { background: var(--uv); color: #fff; }
.no { display: grid; place-items: center; height: 52px; font-size: 1.35rem; color: #1a1038; }
.danny .no { background: var(--sodium); }
.sunna .no { background: var(--glacier); }
.name b { display: block; font-size: 1.25rem; font-weight: 750; line-height: 1.25; }
.name small { font-size: 1rem; color: var(--text-2); }
.act { justify-self: end; color: var(--action); }
.dim { color: var(--text-2); }

.cast { background: #1a1038; color: #fff; padding: 64px 0 72px; }
.cast ul { list-style: none; margin: 28px 0 0; padding: 0; display: grid; gap: 12px; grid-template-columns: repeat(auto-fit, minmax(270px, 1fr)); }
.cast li { color: #1a1038; overflow: hidden; display: flex; flex-direction: column; justify-content: space-between; }
.cast .art { width: 76%; margin: 22px auto 0; }
.cast li > div { background: #fff; padding: 16px 18px 20px; flex: 1; }
.cast h3 { font-size: 1.5rem; margin-bottom: 4px; }
.cast p { line-height: 1.45; }
@media (max-width: 359px) { .cast li { grid-template-columns: 96px 1fr !important; } .cast li > div { padding-inline: 12px !important; } }
@media (max-width: 640px) {
  .cast li { display: grid; grid-template-columns: 130px 1fr; align-items: end; }
  .cast .art { width: 100%; margin: 14px 0 0; }
  .cast li > div { height: 100%; }
}

.make { background: var(--uv); color: #fff; padding: 64px 0 72px; }
.make h3 { font: 750 1.2rem var(--ui); margin-bottom: 12px; }
.grid { display: grid; gap: 40px; }
.btn.pink { background: #ff4f8b !important; border-color: #ff4f8b !important; color: #1a1038 !important; min-height: 60px; font-size: 1.2rem; }
.btn.pink:hover { background: #fff !important; border-color: #fff !important; }
@media (min-width: 900px) {
  .sides { grid-template-columns: 1fr 1fr; gap: 56px; }
  .grid { grid-template-columns: 1.1fr 1fr; gap: 72px; align-items: center; }
  .paper-band, .cast, .make { padding: 96px 0; }
}
</style>
