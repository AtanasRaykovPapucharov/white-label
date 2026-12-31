/* Record sleeves: one of the book's pictures, a colour and the title on a label.
   Drawn on a canvas so that it can be saved, sent and shown on the lock screen. */
import { sceneArt } from '@/components/art/draw'

export const TINTS = ['#ff9b21', '#9cc4ff', '#ff7fab', '#4fd2c2', '#b79cff', '#ffe05e']
/** Pictures anyone can use; the rest open up as their scenes are read. */
export const FREE_ART = ['warehouse', 'tower', 'bus', 'stage', 'shop', 'fjord']
const BY_GENRE = { house: ['stage', 0], acid: ['warehouse', 5], jungle: ['tower', 3], triphop: ['bus', 1], ambient: ['fjord', 1], garage: ['shop', 2] }
export const coverOf = (song) => song.cover ?? { art: BY_GENRE[song.genre][0], tint: BY_GENRE[song.genre][1] }

const picture = (art, side, size) =>
  new Promise((ok, no) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="${size}" height="${size}">${sceneArt(art, 'sunna').replaceAll('var(--side)', side).replaceAll('var(--side-deep)', side)}</svg>`
    const img = new Image()
    img.onload = () => ok(img)
    img.onerror = no
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
  })

/** The title in one or two lines, as large as the label allows. */
function fit(g, title, width, height) {
  const words = title.split(/\s+/)
  const ways = [[title]]
  for (let i = 1; i < words.length; i++) ways.push([words.slice(0, i).join(' '), words.slice(i).join(' ')])
  let best = { size: 0, lines: [title] }
  for (const lines of ways) {
    g.font = '100px "Dela Gothic One"'
    const wide = Math.max(...lines.map((l) => g.measureText(l).width))
    const size = Math.min((width / wide) * 100, height / lines.length / 1.12, 150)
    if (size > best.size) best = { size, lines }
  }
  return best
}

/** @returns a canvas `size` pixels square */
export async function drawCover({ title, by, cover }, size = 1000) {
  const side = TINTS[cover.tint] ?? TINTS[0]
  const k = size / 1000
  await document.fonts?.load('100px "Dela Gothic One"', title + by).catch(() => {})
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const g = canvas.getContext('2d')
  g.drawImage(await picture(cover.art, side, size), 0, 0, size, size)
  g.scale(k, k)
  const { size: px, lines } = fit(g, title, 820, 190)
  const h = lines.length * px * 1.12 + 116
  g.fillStyle = '#fff'
  g.fillRect(0, 1000 - h - 40, 920, h)
  g.fillStyle = side
  g.fillRect(0, 1000 - h - 40, 18, h)
  g.fillStyle = '#1a1038'
  g.textBaseline = 'alphabetic'
  g.font = `${px}px "Dela Gothic One"`
  lines.forEach((l, i) => g.fillText(l, 50, 1000 - h - 40 + 30 + px * 0.86 + i * px * 1.12))
  g.font = '34px "Dela Gothic One"'
  g.fillText(by, 52, 1000 - 40 - 28)
  return canvas
}
export const toBlob = (canvas, type = 'image/png') => new Promise((ok) => canvas.toBlob(ok, type))
