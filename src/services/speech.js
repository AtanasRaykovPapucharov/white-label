/* Reading aloud with the voice the device already has. Sentence by sentence: some
   browsers cut long passages off after fifteen seconds. */
import { ref } from 'vue'

const LANGS = { bg: ['bg'], en: ['en-GB', 'en-IE', 'en'], es: ['es-ES', 'es'] }
export const canSpeak = typeof speechSynthesis !== 'undefined' && typeof SpeechSynthesisUtterance !== 'undefined'
/** Which paragraph is being read; −1 when silent. */
export const spoken = ref(-1)
let turn = 0

const norm = (l) => l.replace('_', '-').toLowerCase()
function voiceFor(locale) {
  const all = speechSynthesis.getVoices()
  for (const want of LANGS[locale]) {
    const fit = all.filter((v) => norm(v.lang).startsWith(want.toLowerCase()))
    if (fit.length) return fit.find((v) => v.localService) ?? fit[0] // one that works in a tunnel first
  }
  return null
}
/** Voices arrive late in some browsers. */
export function findVoice(locale) {
  const now = voiceFor(locale)
  if (now || speechSynthesis.getVoices().length) return Promise.resolve(now)
  return new Promise((ok) => {
    const done = () => {
      clearTimeout(timer)
      speechSynthesis.removeEventListener('voiceschanged', done)
      ok(voiceFor(locale))
    }
    const timer = setTimeout(done, 1200)
    speechSynthesis.addEventListener('voiceschanged', done)
  })
}
export const plain = (text, band = '') => text.replaceAll('{band}', band || 'Slow Ferry').replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1').replace(/\*([^*]+)\*/g, '$1')
const sentences = (text) => text.match(/[^.!?…]+[.!?…]*[”“’»)]*\s*/g) ?? [text]

export function hush() {
  turn++
  spoken.value = -1
  if (canSpeak) speechSynthesis.cancel()
}
/** @returns true when read to the end, false when interrupted, null when there is no voice */
export async function readAloud(paragraphs, locale) {
  hush()
  const mine = turn
  const voice = await findVoice(locale)
  if (mine !== turn) return false
  if (!voice) return null
  for (const [i, p] of paragraphs.entries()) {
    spoken.value = i
    for (const s of sentences(p)) {
      if (!s.trim()) continue
      const ok = await new Promise((done) => {
        const u = new SpeechSynthesisUtterance(s.trim())
        u.voice = voice
        u.lang = voice.lang
        u.rate = 0.96
        u.onend = () => done(true)
        u.onerror = () => done(false)
        speechSynthesis.speak(u)
      })
      if (mine !== turn) return false
      if (!ok) {
        spoken.value = -1
        return false
      }
    }
  }
  spoken.value = -1
  return true
}
