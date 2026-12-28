<template>
  <q-dialog v-model="open">
    <div class="sheet" role="dialog" aria-labelledby="set-title">
      <header class="sheet-head">
        <h2 id="set-title" class="display">{{ t('settings.title') }}</h2>
        <button class="icon-btn" type="button" :aria-label="t('common.close')" @click="open = false"><q-icon name="close" /></button>
      </header>

      <div class="row-item">
        <span>{{ t('settings.language') }}</span>
        <div class="seg"><button v-for="l in LOCALES" :key="l.id" type="button" :lang="l.id" :aria-pressed="s.locale === l.id" @click="s.set({ locale: l.id })">{{ l.name }}</button></div>
      </div>
      <div class="row-item">
        <span>{{ t('settings.theme') }}</span>
        <div class="seg">
          <button type="button" :aria-pressed="!s.dark" @click="s.set({ dark: false })">{{ t('settings.light') }}</button>
          <button type="button" :aria-pressed="s.dark" @click="s.set({ dark: true })">{{ t('settings.dark') }}</button>
        </div>
      </div>
      <div class="row-item">
        <span>{{ t('settings.sound') }}</span>
        <div class="seg">
          <button type="button" :aria-pressed="s.sound" @click="s.set({ sound: true })">{{ t('settings.on') }}</button>
          <button type="button" :aria-pressed="!s.sound" @click="s.set({ sound: false })">{{ t('settings.off') }}</button>
        </div>
      </div>
      <div class="row-item">
        <span>{{ t('settings.size') }}</span>
        <div class="seg sizes">
          <button v-for="n in 4" :key="n" type="button" :aria-pressed="s.size === n - 1" :aria-label="`${t('settings.size')} ${n}`" :style="{ fontSize: 0.85 + n * 0.17 + 'rem' }" @click="s.set({ size: n - 1 })">{{ s.locale === 'bg' ? 'А' : 'A' }}</button>
        </div>
      </div>

      <h3>{{ t('settings.how') }}</h3>
      <p>{{ t('settings.howText') }}</p>
      <button class="link" type="button" @click="reset">{{ t('settings.reset') }}</button>
    </div>
  </q-dialog>
</template>

<script setup>
import { useQuasar } from 'quasar'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { LOCALES } from '@/boot/i18n'
import { useSettings } from '@/stores/settings'
import { useGame } from '@/stores/game'

const open = defineModel({ type: Boolean })
const { t } = useI18n()
const $q = useQuasar()
const s = useSettings()
const game = useGame()
const router = useRouter()

function reset() {
  $q.dialog({ title: t('settings.reset'), message: t('settings.resetText'), cancel: { label: t('common.cancel'), flat: true, noCaps: true }, ok: { label: t('common.delete'), color: 'negative', noCaps: true, unelevated: true } }).onOk(() => {
    open.value = false
    router.push('/').then(() => game.reset())
    $q.notify({ message: t('settings.resetDone'), color: 'dark' })
  })
}
</script>

<style lang="scss" scoped>
.row-item { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 16px; padding: 14px 0; border-bottom: 1px solid var(--hair); font-weight: 600; }
h3 { font: 800 1.125rem/1.3 var(--ui); margin: 22px 0 4px; }
p { line-height: 1.5; }
.sizes button { line-height: 1; min-width: 46px; }
.link { margin-top: 10px; }
@media (max-width: 420px) { .seg button { padding-inline: 9px; } }
</style>
