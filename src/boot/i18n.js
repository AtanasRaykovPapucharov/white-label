import { defineBoot } from '#q-app'
import { createI18n } from 'vue-i18n'
import messages from '@/i18n'
import { read } from '@/services/storage'

export const LOCALES = [
  { id: 'bg', short: 'БГ', name: 'Български' },
  { id: 'en', short: 'EN', name: 'English' },
  { id: 'es', short: 'ES', name: 'Español' },
]

function firstLocale() {
  const saved = read('settings', {}).locale
  if (messages[saved]) return saved
  const wanted = (navigator.languages ?? []).map((l) => l.slice(0, 2))
  return wanted.find((l) => messages[l]) ?? 'bg'
}

export const i18n = createI18n({ legacy: false, locale: firstLocale(), fallbackLocale: 'en', messages })

export default defineBoot(({ app }) => {
  app.use(i18n)
})
