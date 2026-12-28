import { defineBoot } from '#q-app'
import '@fontsource/dela-gothic-one/cyrillic-400.css'
import '@fontsource/dela-gothic-one/latin-ext-400.css'
import '@fontsource/dela-gothic-one/latin-400.css'
import '@fontsource-variable/literata/wght.css'
import '@fontsource-variable/literata/wght-italic.css'
import '@fontsource-variable/sofia-sans/wght.css'
import { useSettings } from '@/stores/settings'

export default defineBoot(({ store }) => {
  useSettings(store).apply()
})
