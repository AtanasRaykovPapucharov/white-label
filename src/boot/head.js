import { defineBoot } from '#q-app'
import { useSettings } from '@/stores/settings'
import { ICONS } from '@/icons'

export default defineBoot(({ app, store }) => {
  app.config.globalProperties.$q.iconMapFn = (name) => {
    if (ICONS[name]) return { icon: ICONS[name] }
    if (import.meta.env.DEV && /^[a-z_0-9]+$/.test(name)) console.warn(`Icon "${name}" is not in src/icons.js`)
  }
  useSettings(store).apply()
})
