/* The only place that touches localStorage. Private windows and full disks
   throw; the game then simply goes on without saving. */
const PREFIX = 'white-label:'

export function read(key, fallback = null) {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    return raw === null ? fallback : (JSON.parse(raw) ?? fallback)
  } catch {
    return fallback
  }
}
export function write(key, value) {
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
