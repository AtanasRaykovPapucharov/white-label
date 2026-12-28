import { defineBoot } from '#q-app'

/* Only for the real thing on the web: not in development, not in the single file. */
export default defineBoot(() => {
  if (!import.meta.env.PROD || !location.protocol.startsWith('http') || !('serviceWorker' in navigator)) return
  // Game Book Hub: на служебния адрес (*.vercel.app) без service worker – иначе пазачът не може да пренасочи към хъба
  if (/\.vercel\.app$/.test(location.hostname)) return
  const keep = () => navigator.serviceWorker.register('sw.js').catch(() => {})
  if (document.readyState === 'complete') keep()
  else window.addEventListener('load', keep) // the page first, the copy after it
})
