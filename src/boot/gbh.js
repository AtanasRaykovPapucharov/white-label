// Връзка с Game Book Hub (gamebookhub.com/whitelabel/): прогресът в облака и краищата в профила.
// Първо в boot списъка – сваля прогреса от облака, преди store-овете да го прочетат от localStorage.
// Без мрежа или отворена направо (не от хъба) – книгата работи само локално, както досега.
import { defineBoot } from '#q-app'
import { gbh } from '../gbh.js'
import { reportSavedEndings } from '../hub.js'
import { freeze } from '../services/storage.js'

const GBH_API = 'https://cnuswftyjhnbghkxkqup.supabase.co/functions/v1/gbh-api'
// С обхват, но без интернет (автобус, тунел) облакът може да мълчи до 11 секунди. Толкова не чакаме.
const PATIENCE_MS = 3500

export default defineBoot(async ({ router }) => {
  // токените от хъба не трябва да остават в адреса
  router?.isReady().then(() => {
    const q = { ...router.currentRoute.value.query }
    if ('gbh_api' in q || 'gbh_token' in q) {
      delete q.gbh_api
      delete q.gbh_token
      router.replace({ query: q })
    }
  })

  let started = false
  // По-нов прогрес от друго устройство, дошъл след като книгата вече е тръгнала: това, което
  // е в паметта, е старото. Спираме да записваме, за да не го качим върху новото, и презареждаме.
  gbh.on('change', (e) => {
    if (!started || e.reason !== 'restored') return
    freeze()
    location.reload()
  })

  const connect = (async () => {
    await gbh.init({ book: 'white-label', apiUrl: GBH_API })
    // всичко с „white-label:“ отпред е прогресът; настройките (език, тема…) и последният екран са за устройството
    await gbh.syncStorage({ prefix: 'white-label:', exclude: ['white-label:settings', 'white-label:studio-view'] })
    reportSavedEndings()
  })().catch((e) => console.warn('[gbh]', e))
  await Promise.race([connect, new Promise((go) => setTimeout(go, PATIENCE_MS))])
  started = true
})
