/* One language is loaded at a time; each is its own chunk in the build. */
export const loadContent = {
  bg: () => import('./bg.js'),
  en: () => import('./en.js'),
  es: () => import('./es.js'),
}
