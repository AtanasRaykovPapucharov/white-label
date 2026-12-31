/* The only place that touches localStorage. Private windows and full disks
   throw; the game then simply goes on without saving. */
const PREFIX = 'white-label:'
let frozen = false
/** Nothing more is written until the page reloads (see boot/gbh.js). */
export const freeze = () => (frozen = true)

export function read(key, fallback = null) {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    return raw === null ? fallback : (JSON.parse(raw) ?? fallback)
  } catch {
    return fallback
  }
}
export function write(key, value) {
  if (frozen) return false
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
export function forget(key) {
  try {
    localStorage.removeItem(PREFIX + key)
  } catch {
    /* nothing to forget */
  }
}
