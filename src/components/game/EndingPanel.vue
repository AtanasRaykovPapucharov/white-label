<template>
  <section class="end">
    <p class="kind"><b class="display">{{ game.content.endings[game.scene.ending] }}</b></p>
    <p>{{ t('story.found', { n: game.found, all: ENDINGS.length }) }}</p>
    <p v-if="game.found < ENDINGS.length">{{ t('story.newReadingHint') }}</p>
    <div class="acts">
      <button class="btn" type="button" @click="game.begin()">{{ t('story.newReading') }}</button>
      <router-link class="btn btn--line" to="/crate">{{ t('story.toCrate') }}</router-link>
    </div>
    <h2>{{ t('story.backTo') }}</h2>
    <div class="back">
      <button v-for="c in CHAPTERS.filter((x) => game.reached.includes(x.id))" :key="c.id" type="button" :class="c.pov" :aria-label="`${chapterNo(c.id, locale)} ${game.content.chapters[c.id].title}`" @click="game.goTo(c.id)">
        <span class="display">{{ chapterNo(c.id, locale) }}</span>
      </button>
    </div>
  </section>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import { useGame } from '@/stores/game'
import { CHAPTERS, ENDINGS } from '@/story/book'
import { chapterNo } from '@/services/labels'
const { t, locale } = useI18n()
const game = useGame()
</script>

<style lang="scss" scoped>
.end { margin-top: 36px; padding: 24px 20px; background: var(--side); color: #1a1038; border-radius: 4px; p { line-height: 1.5; } }
.kind b { font-size: 1.5rem; line-height: 1.2; font-weight: 400; display: block; margin-bottom: 12px; }
.acts { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 18px; .btn { background: #1a1038 !important; border-color: #1a1038 !important; color: #fff !important; } .btn--line { background: none !important; color: #1a1038 !important; } }
h2 { font: 800 1.125rem var(--ui); margin: 26px 0 10px; }
.back { display: flex; flex-wrap: wrap; gap: 8px; }
.back button { width: 52px; height: 52px; border-radius: 50%; border: 2px solid #1a1038; cursor: pointer; background: #fff; color: #1a1038; }
.back button:hover { background: #1a1038; color: #fff; }
</style>
