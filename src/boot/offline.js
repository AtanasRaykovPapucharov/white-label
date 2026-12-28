import { defineBoot } from '#q-app'

/* Only for the real thing on the web: not in development, not in the single file. */
export default defineBoot(() => {
  if (!import.meta.env.PROD || !location.protocol.startsWith('http') || !('serviceWorker' in navigator)) return
  const keep = () => navigator.serviceWorker.register('sw.js').catch(() => {})
  if (document.readyState === 'complete') keep()
  else window.addEventListener('load', keep) // the page first, the copy after it
})
