import { defineStore } from 'pinia'
import { Dark, Lang } from 'quasar'
import { i18n } from '@/boot/i18n'
import { read, write } from '@/services/storage'

const quasarLang = {
  bg: () => import('quasar/lang/bg.js'),
  en: () => import('quasar/lang/en-GB.js'),
  es: () => import('quasar/lang/es.js'),
}

export const useSettings = defineStore('settings', {
  state: () => ({
    locale: i18n.global.locale.value,
    dark: false,
    sound: true,
    size: 1, // 0 small, 1 normal, 2 large, 3 very large
    ...read('settings', {}),
  }),
  actions: {
    set(patch) {
      Object.assign(this, patch)
      write('settings', { locale: this.locale, dark: this.dark, sound: this.sound, size: this.size })
      this.apply()
    },
    apply() {
      if (!quasarLang[this.locale]) this.locale = i18n.global.locale.value
      i18n.global.locale.value = this.locale
      document.documentElement.lang = this.locale // also picks the Bulgarian letterforms
      document.documentElement.dataset.size = this.size
      document.title = i18n.global.t('title')
      Dark.set(this.dark)
      quasarLang[this.locale]().then((m) => Lang.set(m.default))
    },
  },
})
