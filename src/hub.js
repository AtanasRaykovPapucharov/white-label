// Game Book Hub: какво праща книгата към профила на читателя.
// Без връзка с хъба всички тези повиквания тихо не правят нищо (вижте gbh.js).
import { gbh } from './gbh.js'

const quiet = (p) => Promise.resolve(p).catch(() => {})

/** открит край → в профила в хъба („N от M края“). Без връзка с хъба се пази и се праща по-късно. */
export function reportEnding(id) {
  if (id) quiet(gbh.ending(String(id)))
}

/** първият довършен прочит → книгата е завършена */
export const reportComplete = () => quiet(gbh.complete())

/** изпълнена задача в студиото → в отчета */
export const reportLesson = (id) => gbh.task(`studio-${id}`, true)

/* Имената на главите за „докъде си стигнал“. Хъбът ги иска на български и английски
   наведнъж, а книгата зарежда само един език; check-story пази да съвпадат. */
export const CHAPTER_NAMES = {
  A1: ['Уикът', 'The Wick'],
  B1: ['Брашно', 'Flour'],
  A2: ['Триста копия', 'Three hundred copies'],
  B2: ['Четирима', 'Four'],
  A3: ['Целият град', 'All over town'],
  B3: ['Дребният шрифт', 'Small print'],
  A4: ['Нощта преди', 'The night before'],
  B4: ['Деветият етаж', 'Ninth floor'],
}

/** нова глава → „докъде си стигнал“ и стигнат раздел */
export function reportChapter(id) {
  const at = Object.keys(CHAPTER_NAMES).indexOf(id)
  if (at < 0) return
  const [bg, en] = CHAPTER_NAMES[id]
  const no = id.replace('A', 'А').replace('B', 'Б')
  gbh.status({ label: `${no}: ${bg}`, label_en: `${id}: ${en}`, percent: Math.round((at / 8) * 100) })
  gbh.chapter(id)
}

/** стигнат финал → 100% */
export const reportFinale = () => gbh.status({ label: 'Стигнат финал', label_en: 'Reached an ending', percent: 100 })

/** краищата, открити преди връзката с хъба (или на друго устройство) – от запазената игра в localStorage */
export function reportSavedEndings(key = 'white-label:endings', field = null) {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || 'null')
    const v = field ? saved?.[field] : saved
    // { id: брой/дата } или [id, …]
    const ids = Array.isArray(v) ? v : v && typeof v === 'object' ? Object.keys(v) : []
    const known = new Set(gbh.localEndings())
    for (const id of ids) if (!known.has(id)) reportEnding(id)
  } catch {
    /* няма запис или е повреден */
  }
}
