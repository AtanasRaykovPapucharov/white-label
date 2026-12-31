/* Pure functions over a save object. No Vue, no storage – so the same code
   runs in the app and in scripts/check-story.mjs. */
import { SCENES, SECRETS, START, START_STATS, STATS, STAT_MAX } from './book.js'

export const newSave = (again = false) => ({
  v: 1,
  scene: START,
  stats: { ...START_STATS },
  flags: again ? ['again'] : [],
  band: '',
  result: null, // how the last hands-on test went: 'win' | 'lose'
  delta: null, // what the last step changed, for the faders to show
  path: [START],
  log: [], // what was done on each page: { s: scene, c: choice } or { s, r: 'win' | 'lose' }
  steps: 0,
})

export const isSave = (s) => !!s && s.v === 1 && !!SCENES[s.scene] && !!s.stats && Array.isArray(s.flags) && Array.isArray(s.path)

/** `world` holds what lives outside the save: { hasTrack } */
export function meets(save, cond, world = {}) {
  if (!cond) return true
  const has = (f) => save.flags.includes(f)
  if (cond.flag && !has(cond.flag)) return false
  if (cond.notFlag && has(cond.notFlag)) return false
  if (cond.notFlags?.some(has)) return false
  if (cond.any && !cond.any.some(has)) return false
  if (cond.been && !save.path.includes(cond.been)) return false
  if (cond.notBeen && save.path.includes(cond.notBeen)) return false
  if (cond.again && !has('again')) return false
  if (cond.hasTrack && !world.hasTrack) return false
  if (cond.win && save.result !== 'win') return false
  if (cond.min && !Object.entries(cond.min).every(([k, n]) => save.stats[k] >= n)) return false
  if (cond.max && !Object.entries(cond.max).every(([k, n]) => save.stats[k] <= n)) return false
  return true
}

export function applyEffects(save, fx) {
  if (!fx) return save
  const stats = { ...save.stats }
  const delta = { ...(save.delta ?? {}) }
  for (const k of STATS) {
    const n = fx.add?.[k] ?? 0
    if (!n) continue
    const to = Math.max(0, Math.min(STAT_MAX, stats[k] + n))
    if (to !== stats[k]) delta[k] = (delta[k] ?? 0) + (to - stats[k])
    stats[k] = to
  }
  let flags = [...save.flags]
  for (const f of fx.flags ?? []) if (!flags.includes(f)) flags.push(f)
  if (fx.unflags) flags = flags.filter((f) => !fx.unflags.includes(f))
  return { ...save, stats, flags, delta }
}

const noted = (save, entry) => ({ ...save, log: [...(save.log ?? []), { s: save.scene, ...entry }] })

export function resolve(save, to, world) {
  if (typeof to === 'string') return to
  return to.find((r) => meets(save, r.if, world))?.to
}

export function enter(save, id) {
  const next = {
    ...save,
    scene: id,
    result: null,
    steps: save.steps + 1,
    path: [...save.path, id],
  }
  return applyEffects(next, SCENES[id].effects)
}

export function choicesOf(save, world) {
  return (SCENES[save.scene].choices ?? [])
    .map((c) => ({ ...c, open: meets(save, c.if, world) }))
    .filter((c) => c.open || c.closed)
}

export function choose(save, choiceId, world) {
  const c = choicesOf(save, world).find((x) => x.id === choiceId && x.open)
  if (!c) return save
  const after = applyEffects({ ...noted(save, { c: choiceId }), delta: null }, c.effects)
  return enter(after, resolve(after, c.to, world))
}

export function goOn(save, world) {
  const scene = SCENES[save.scene]
  if (scene.test && save.result) return enter({ ...noted(save, { r: save.result }), delta: null }, scene.test[save.result])
  if (!scene.next) return save
  return enter({ ...noted(save, {}), delta: null }, resolve(save, scene.next, world))
}

export function finishTest(save, won) {
  const { test } = SCENES[save.scene]
  if (!test || save.result) return save
  const after = applyEffects({ ...save, delta: null }, won ? test.winFx : test.loseFx)
  return { ...after, result: won ? 'win' : 'lose' }
}

/** [{ id, s, open }] – every secret this reading has touched, as it stands now. */
export const secretsOf = (save) =>
  SECRETS.flatMap(({ id, states }) => {
    const now = states.find((x) => meets(save, x.if))
    return now ? [{ id, s: now.s, open: !!now.open }] : []
  })
