/* The illustrations: flat colour and ink, like a night-club flyer. Each is a
   function returning SVG for an 800×800 sheet. The page crops it to a wide strip
   on a phone and a tall one on a desktop, so what matters stays inside the
   middle 600×560. Colours are CSS variables: --side follows whose turn it is. */

const c = {
  side: 'var(--side)', deep: 'var(--side-deep)', ink: '#1a1038', white: '#fff', uv: '#5b2be0', pink: '#ff4f8b',
  sod: '#ff9b21', ice: '#9cc4ff', mint: '#4fd2c2', plum: '#3a2170', straw: '#ffe7a3', brick: '#e2574c',
}
const R = (x, y, w, h, f, a = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${a}/>`
const O = (x, y, r, f, a = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${a}/>`
const P = (d, f, a = '') => `<path d="${d}" fill="${f}" ${a}/>`
const L = (d, s, w = 4, a = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${a}/>`
const G = (x, y, k, inner, a = '') => `<g transform="translate(${x} ${y}) scale(${k})" ${a}>${inner}</g>`
const T = (x, y, size, s, f, a = '') => `<text x="${x}" y="${y}" font-size="${size}" fill="${f}" font-family="'Dela Gothic One',sans-serif" ${a}>${s}</text>`
const times = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('')
const rnd = (seed) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
const bg = (f = c.side) => R(0, 0, 800, 800, f)

/* ---------- things ---------- */
const record = (x, y, r, label = c.white, inner = '') =>
  O(x, y, r, c.ink) + [0.9, 0.78, 0.66, 0.54].map((k) => O(x, y, r * k, 'none', `stroke="${c.plum}" stroke-width="${r * 0.018}"`)).join('') +
  O(x, y, r * 0.36, label) + inner + O(x, y, r * 0.045, c.ink)

const speaker = (x, y, w, h, f = c.ink) =>
  R(x, y, w, h, f) + O(x + w / 2, y + h * 0.24, w * 0.2, c.plum) + O(x + w / 2, y + h * 0.24, w * 0.08, c.side) +
  O(x + w / 2, y + h * 0.66, w * 0.39, c.plum) + O(x + w / 2, y + h * 0.66, w * 0.27, f) + O(x + w / 2, y + h * 0.66, w * 0.12, c.side)

const windows = (x, y, cols, rows, w, h, gx, gy, pick) =>
  times(rows, (r) => times(cols, (k) => { const f = pick(k, r); return f ? R(x + k * (w + gx), y + r * (h + gy), w, h, f) : '' }))

function skyline(base, f, seed, { min = 60, max = 210, lit = c.sod, chance = 0.22 } = {}) {
  const r = rnd(seed)
  let out = ''
  for (let x = -20; x < 820; ) {
    const w = 46 + r() * 74
    const h = min + r() * (max - min)
    out += R(x, base - h, w + 1, h + 400, f)
    if (lit) for (let wy = base - h + 14; wy < base - 12; wy += 22) for (let wx = x + 9; wx < x + w - 14; wx += 19) if (r() < chance) out += R(wx, wy, 8, 11, lit)
    x += w
  }
  return out
}
const crowd = (y, f, seed, arms = true) => {
  const r = rnd(seed)
  return times(17, (i) => {
    const x = i * 52 - 14 + r() * 16
    const h = y + r() * 34
    return O(x, h, 25, f) + P(`M${x - 40} 820V${h + 62}Q${x - 38} ${h + 28} ${x} ${h + 26}Q${x + 38} ${h + 28} ${x + 40} ${h + 62}V820Z`, f) +
      (arms && r() < 0.42 ? L(`M${x + 24} ${h + 60}L${x + 34} ${h - 30}L${x + 22 + r() * 30} ${h - 84}`, f, 17) : '')
  })
}
const beam = (x, y, x1, x2, f, o = 0.55) => P(`M${x} ${y}L${x1} 800L${x2} 800Z`, f, `opacity="${o}"`)
const deck = (x, y, k = 1, label = c.white) =>
  G(x, y, k, R(0, 0, 250, 200, c.white, 'rx="8"') + R(0, 186, 250, 14, c.plum) + record(106, 96, 82, label) + L('M218 34V92L176 134', c.ink, 8) + O(218, 34, 14, c.ink) + R(206, 122, 24, 60, c.ice, 'rx="3"') + R(202, 146, 32, 12, c.pink, 'rx="2"'))
const train = (x, y, k = 1) =>
  G(x, y, k, R(0, 0, 1400, 96, c.white) + R(0, 70, 1400, 12, c.uv) + times(16, (i) => R(24 + i * 84, 18, 58, 38, i % 3 ? c.ink : c.sod)))
const wave = (y, f, w = 5) => times(3, (i) => L(`M-20 ${y + i * 34}q50 -18 100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0`, f, w, `opacity="${0.9 - i * 0.22}"`))
const mic = (x, y, k = 1, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})">${R(-10, 0, 20, 90, c.ink, 'rx="8"')}${O(0, -10, 26, c.plum)}${L('M-24 -12H24M-18 -26H18M-18 4H18', c.ice, 3)}</g>`
const mug = (x, y, k, f) => G(x, y, k, L('M38 -46q34 0 30 22t-34 20', f, 10) + R(-40, -64, 80, 70, f, 'rx="8"') + R(-32, -60, 64, 8, c.plum))

/* ---------- people: head and shoulders, standing on (0,0) ---------- */
const eyes = (o, y = -204) => o === 'closed'
  ? L(`M-29 ${y}q9 8 18 0M11 ${y}q9 8 18 0`, c.ink, 4)
  : O(-19, y, 5, c.ink) + O(19, y, 5, c.ink)
const face = (skin, shade, o, mouth) =>
  R(-20, -166, 40, 52, shade) + R(-46, -262, 92, 116, skin, 'rx="45"') + eyes(o) + L('M0 -198l-5 20h8', shade, 4) +
  (mouth === 'sing' ? `<ellipse cx="0" cy="-163" rx="9" ry="7.5" fill="${c.ink}"/>` : mouth === 'flat' ? L('M-11 -163h22', c.ink, 4) : L('M-13 -166q13 10 26 0', c.ink, 4))
const body = (f, w = 112) => P(`M${-w} 4C${-w} -78 ${-w + 26} -112 -40 -124L40 -124C${w - 26} -112 ${w} -78 ${w} 4Z`, f)

const who = {
  danny: (o, m) => body(c.uv) + L('M0 -112V0', c.white, 5) + P('M-40 -126L0 -96L40 -126L34 -142H-34Z', c.white) +
    face('#f7cba9', '#e3a680', o, m) + O(0, -268, 13, '#5a2f22') +
    P('M-50 -196C-62 -290 -4 -292 0 -268C4 -292 62 -290 50 -196C46 -228 26 -248 0 -256C-26 -248 -46 -228 -50 -196Z', '#5a2f22') +
    L('M-54 -212C-60 -302 60 -302 54 -212', c.ink, 9) + R(-66, -228, 22, 46, c.pink, 'rx="9"') + R(44, -228, 22, 46, c.pink, 'rx="9"'),
  sunna: (o, m) => P('M-64 -138C-74 -220 -66 -284 0 -284C66 -284 74 -220 64 -138Z', c.straw) + body(c.white, 122) +
    face('#ffdcc8', '#f3b79c', o, m) + R(-38, -146, 76, 34, c.white, 'rx="13"') + L('M-38 -126H38', '#d9d2ee', 3) +
    P('M-50 -198C-56 -296 56 -296 50 -198C34 -224 -34 -224 -50 -198Z', c.straw) +
    L('M-104 -46l17 -18l17 18l17 -18l17 18l17 -18l17 18l17 -18l17 18l17 -18l17 18l17 -18l17 18', c.uv, 7) + L('M-108 -22H108', c.pink, 7),
  priya: (o, m) => body(c.ink) + P('M-40 -126L0 -70L40 -126L26 -144H-26Z', c.mint) + face('#b9754d', '#96583a', o, m) +
    P('M-49 -206C-58 -290 58 -290 49 -206C44 -232 34 -240 18 -240C2 -240 -8 -250 -20 -238C-36 -238 -44 -226 -49 -206Z', c.ink) +
    O(-19, -204, 15, 'none', `stroke="${c.white}" stroke-width="4"`) + O(19, -204, 15, 'none', `stroke="${c.white}" stroke-width="4"`) + L('M-4 -205h8', c.white, 4) + O(-47, -176, 5, c.sod) + O(47, -176, 5, c.sod),
  frances: (o, m) => P('M-60 -150C-74 -240 -58 -290 4 -290C66 -290 74 -236 60 -150Z', '#d8d3e6') + body('#8d86a8', 108) + P('M-40 -126L0 -46L40 -126Z', c.white) + face('#efc6b2', '#d79f88', o, m) +
    P('M-50 -190C-56 -278 56 -290 51 -186C46 -226 14 -240 -8 -252C-14 -232 -40 -222 -50 -190Z', '#d8d3e6') + O(-48, -172, 6, c.sod) + O(48, -172, 6, c.sod),
  moss: (o, m) => body(c.pink, 128) + R(-44, -138, 88, 26, c.ink, 'rx="10"') + L('M0 -112V0', c.ink, 5) + face('#7c4a30', '#633823', o, m) +
    P('M-46 -186C-46 -138 -24 -140 0 -140C24 -140 46 -138 46 -186C38 -174 24 -178 0 -177C-24 -178 -38 -174 -46 -186Z', c.ink) + L('M-10 -163q10 6 20 0', '#c98a68', 4) +
    P('M-50 -224C-52 -300 52 -300 50 -224Z', c.uv) + R(-55, -236, 110, 24, '#4a1fc4', 'rx="8"'),
}
export const person = (id, x, y, k = 1, o = 'open', m = 'smile') => G(x, y, k, who[id](o, m))
const standing = (id, x, y, k = 1, o, m) =>
  G(x, y, k, R(-58, -10, 48, 200, '#7b5ad0') + R(10, -10, 48, 200, '#7b5ad0') + R(-70, 188, 62, 18, c.white, 'rx="6"') + R(8, 188, 62, 18, c.white, 'rx="6"') + R(-102, -80, 204, 150, { danny: c.uv, sunna: c.white, priya: c.ink, moss: c.pink }[id], 'rx="30"') + who[id](o, m))
/* seen from behind: two heads on a bus, four on a sleeve */
const back = (id, x, y, k = 1) =>
  G(x, y, k, body({ danny: c.uv, sunna: c.white, priya: c.ink, moss: c.pink }[id], 118) +
    ({ danny: () => R(-20, -166, 40, 52, '#e3a680') + R(-46, -258, 92, 108, '#f7cba9', 'rx="44"') + P('M-49 -196C-54 -290 54 -290 49 -196C40 -178 -40 -178 -49 -196Z', '#5a2f22') + L('M-54 -212C-60 -302 60 -302 54 -212', c.ink, 9) + R(-66, -228, 22, 46, c.pink, 'rx="9"') + R(44, -228, 22, 46, c.pink, 'rx="9"'),
      sunna: () => P('M-64 -132C-74 -220 -66 -284 0 -284C66 -284 74 -220 64 -132Z', c.straw) + L('M-104 -46l17 -18l17 18l17 -18l17 18l17 -18l17 18l17 -18l17 18l17 -18l17 18l17 -18l17 18', c.uv, 7),
      priya: () => R(-20, -166, 40, 52, '#96583a') + R(-48, -270, 96, 112, c.plum, 'rx="45"'),
      moss: () => R(-22, -166, 44, 52, '#633823') + R(-46, -262, 92, 112, '#7c4a30', 'rx="44"') + P('M-50 -214C-52 -300 52 -300 50 -214Z', c.uv) }[id])())

const bus = (x, y, k) => G(x, y, k,
  R(0, 0, 620, 330, c.brick, 'rx="26"') + R(26, 34, 568, 92, c.ink, 'rx="10"') + R(26, 184, 470, 80, c.ink, 'rx="10"') +
  times(6, (i) => R(34 + i * 93, 42, 85, 76, i === 5 ? c.straw : c.sod, 'rx="6"')) + times(5, (i) => R(34 + i * 92, 192, 84, 64, c.straw, 'rx="6"')) +
  R(516, 184, 78, 146, c.ink) + R(524, 192, 28, 130, c.ice) + R(558, 192, 28, 130, c.ice) + R(0, 142, 620, 12, c.white) + O(130, 332, 44, c.ink) + O(130, 332, 18, c.white) + O(450, 332, 44, c.ink) + O(450, 332, 18, c.white))

const mountains = (snow = c.white, rock = c.uv) =>
  P('M-20 560L150 250L250 390L390 190L560 430L650 320L830 560Z', rock) + P('M150 250L250 390L214 408L184 372L150 402L112 372L82 374Z', snow) + P('M390 190L500 345L456 336L420 388L382 330L340 366L298 322Z', snow) + P('M650 320L735 432L694 422L660 446L622 408L592 392Z', snow)
const quay = () => R(0, 560, 800, 240, c.ink) + wave(600, c.ice) + P('M250 800L330 640H470L550 800Z', '#6b4aa8') + times(4, (i) => L(`M${330 - i * 20} ${650 + i * 40}H${470 + i * 20}`, c.ink, 5)) + R(322, 616, 14, 70, c.straw) + R(464, 616, 14, 70, c.straw)
const table = (y, f = c.white) => P(`M120 ${y}H680L790 800H10Z`, f)
const chair = (x, y, k, f) => G(x, y, k, R(-42, -130, 84, 96, f, 'rx="10"') + R(-50, -34, 100, 20, f, 'rx="6"') + R(-46, -20, 12, 88, f) + R(34, -20, 12, 88, f))
const river = (sky, seed, lit) => bg(sky) + skyline(470, c.plum, seed, { lit, min: 40, max: 170 }) + R(0, 470, 800, 330, c.uv) + wave(520, sky, 5)
const arches = () => bg(c.side) + R(0, 0, 800, 150, c.plum) + train(-60, 36) + R(0, 146, 800, 20, c.ink) +
  P('M0 166H800V800H700V470A300 260 0 0 0 100 470V800H0Z', c.brick) + times(7, (r) => times(9, (k) => (r < 2 || k < 1 || k > 7 ? R(k * 94 - (r % 2) * 47, 186 + r * 84, 70, 9, c.ink, 'opacity=".22"') : ''))) + P('M100 800V470A300 260 0 0 1 700 470V800Z', c.ink)

const PHONE = '<!--caller-->'
export const ART = {
  warehouse: () => bg() + windows(60, 60, 7, 3, 80, 74, 20, 18, (k, r) => ((k * 3 + r) % 5 ? c.ink : c.white)) + beam(400, -20, 40, 230, c.white, 0.4) + beam(400, -20, 330, 470, c.white, 0.55) + beam(400, -20, 570, 760, c.white, 0.4) +
    speaker(40, 300, 170, 420) + speaker(590, 300, 170, 420) + person('sunna', 400, 610, 1.15, 'closed', 'sing') + crowd(640, c.ink, 7),
  voice: () => bg() + times(9, (i) => O(400, 400, 660 - i * 74, i % 2 ? c.side : c.white, i % 2 ? '' : 'opacity=".55"')) + person('sunna', 400, 700, 1.7, 'closed', 'sing') + mic(300, 505, 1.5, 24),
  decks: () => bg(c.uv) + times(6, (i) => R(0, i * 62, 800, 26, c.side, 'opacity=".9"')) + person('danny', 400, 470, 1.3, 'closed', 'flat') + R(0, 460, 800, 340, c.ink) + deck(70, 480, 1.05) + deck(468, 480, 1.05, c.pink) + R(346, 480, 110, 210, c.plum, 'rx="6"') + times(3, (i) => R(366 + i * 28, 500, 8, 120, c.ink) + R(358 + i * 28, 530 + ((i * 37) % 60), 24, 16, c.white, 'rx="2"')) + R(366, 650, 70, 10, c.ink) + R(384, 642, 18, 26, c.pink, 'rx="2"'),
  dawn: () => bg() + O(560, 330, 120, c.white) + skyline(470, c.uv, 11, { lit: null }) + R(0, 470, 800, 330, c.ink) + G(120, 330, 1, R(0, 40, 250, 150, c.pink, 'rx="16"') + R(150, 60, 84, 54, c.ink, 'rx="6"') + P('M0 40L-40 -44H70L90 40Z', c.pink) + O(60, 192, 32, c.plum) + O(200, 192, 32, c.plum) + R(-10, 100, 70, 40, c.white)) +
    standing('sunna', 430, 540, 0.72) + standing('danny', 580, 540, 0.75, 'open', 'smile') + mug(505, 545, 0.45, c.white) + L('M500 500q-12 -18 0 -34t0 -34', c.white, 5),
  bakery: () => bg() + R(0, 0, 800, 480, c.white) + times(9, (i) => times(6, (r) => (((i + r) % 2) ? R(i * 92 - 10, r * 80, 92, 80, c.side, 'opacity=".45"') : ''))) + R(70, 170, 300, 310, c.ink, 'rx="12"') + R(100, 210, 240, 180, c.sod, 'rx="8"') + times(3, (i) => P(`M${122 + i * 70} 350q30 -50 60 0z`, '#b0561f')) + L('M110 424H330', c.white, 10) +
    G(520, 200, 1, R(0, 0, 190, 100, c.uv, 'rx="10"') + O(50, 52, 32, c.ink) + R(100, 24, 72, 12, c.white) + O(118, 68, 9, c.pink) + O(152, 68, 9, c.sod) + L('M160 0L220 -84', c.ink, 6)) + R(480, 300, 270, 16, c.ink) + person('sunna', 440, 610, 1.25, 'open', 'flat') + R(0, 580, 800, 220, c.plum) + times(5, (i) => P(`M${90 + i * 130} 640q50 -76 100 0z`, '#e8a35c') + L(`M${118 + i * 130} 616l14 14M${144 + i * 130} 608l14 14`, c.white, 5)),
  tower: () => bg(c.ink) + O(620, 210, 70, c.white) + skyline(700, c.plum, 23, { max: 160 }) + R(250, 190, 270, 640, c.uv) + windows(276, 226, 5, 9, 30, 38, 19, 24, (k, r) => (r === 0 && k > 2 ? c.pink : (k * 7 + r * 5) % 4 === 0 ? c.sod : c.ink)) + R(380, 90, 9, 104, c.white) + L('M346 108H424M356 130H414', c.white, 7) + times(3, (i) => L(`M${450 + i * 34} ${64 - i * 16}q${34 + i * 10} 44 0 ${88 + i * 32}M${318 - i * 34} ${64 - i * 16}q${-34 - i * 10} 44 0 ${88 + i * 32}`, c.side, 8)),
  canal: () => bg() + skyline(380, c.uv, 5, { lit: null, max: 150 }) + P('M0 380H800V800H0Z', c.plum) + P('M-10 800C160 640 470 600 810 420V380H0Z', c.ink) + G(560, 160, 1, R(0, 40, 12, 330, c.ink) + O(6, 34, 26, c.sod) + O(6, 34, 88, c.sod, 'opacity=".35"')) + standing('danny', 330, 420, 0.7) + standing('sunna', 450, 420, 0.68) + mug(272, 420, 0.4, c.white) + mug(508, 420, 0.4, c.white) + times(4, (i) => L(`M${430 + i * 60} ${640 + i * 36}h${120 - i * 8}`, c.ice, 6)),
  bus: () => bg(c.ink) + skyline(560, c.plum, 31, { max: 330, chance: 0.3 }) + P('M0 800L340 560H460L800 800Z', '#2a1758') + times(4, (i) => R(394 - i * 3, 586 + i * 54, 12 + i * 6, 26 + i * 6, c.white)) + O(170, 440, 46, c.brick, 'opacity=".9"') + O(640, 400, 34, c.mint) + O(250, 500, 20, c.sod) + O(560, 520, 24, c.brick) + R(0, 0, 800, 90, c.brick) + R(0, 0, 46, 800, c.brick) + R(754, 0, 46, 800, c.brick) + back('danny', 290, 790, 1.25) + back('sunna', 500, 790, 1.25) + L('M352 500C372 620 420 620 432 506', c.white, 5) + R(0, 700, 800, 110, c.brick, 'opacity="0"'),
  studio: () => bg() + times(5, (i) => R(i * 170 - 20, 0, 150, 420, i % 2 ? c.uv : c.pink, 'opacity=".9"') + L(`M${i * 170 - 10} 60h130M${i * 170 - 10} 180h130M${i * 170 - 10} 300h130`, c.ink, 4, 'opacity=".25"')) + R(0, 420, 800, 380, c.plum) + person('danny', 280, 560, 1.15, 'closed') + R(90, 540, 390, 110, c.white, 'rx="8"') + times(8, (i) => R(116 + i * 43, 590, 32, 32, [c.sod, c.sod, c.pink, c.sod, c.mint, c.sod, c.pink, c.ink][i], 'rx="3"')) + R(116, 556, 120, 20, c.ink) + R(70, 650, 430, 20, c.ink) + standing('sunna', 610, 560, 0.95, 'closed', 'sing') + G(560, 640, 1, P('M-46 80V0H4V48H40V80Z', c.sod) + mic(-20, -34, 0.7, 0)),
  cutting: () => bg() + times(6, (i) => R(40 + i * 128, 60, 96, 130, i % 2 ? c.ink : c.white) + O(88 + i * 128, 125, 34, i % 2 ? c.white : c.ink) + O(88 + i * 128, 125, 11, i % 2 ? c.ink : c.white)) + R(0, 640, 800, 160, c.ink) + record(400, 470, 260, c.white) + T(400, 440, 34, '300', c.ink, 'text-anchor="middle"') + L('M690 170V330L520 420', c.white, 20) + L('M690 170V330L520 420', c.ink, 8) + O(690, 170, 36, c.pink) + P('M500 400l34 18l-26 24z', c.pink),
  phonebox: () => bg(c.ink) + skyline(620, c.plum, 41, { max: 260 }) + R(0, 620, 800, 180, c.uv) + R(250, 110, 300, 600, c.brick, 'rx="16"') + R(270, 134, 260, 44, c.white) + R(280, 200, 240, 460, c.straw) + PHONE + times(2, (i) => R(356 + i * 80, 200, 8, 460, c.brick)) + times(5, (i) => R(280, 284 + i * 78, 240, 8, c.brick)) + R(236, 690, 328, 30, c.ink),
  shop: () => bg() + times(5, (r) => times(8, (k) => R(20 + k * 98, 30 + r * 92, 82, 80, [c.uv, c.pink, c.white, c.mint, c.ink, c.sod, c.ice][(k * 3 + r * 5) % 7]) + ((k + r) % 3 ? '' : O(61 + k * 98, 70 + r * 92, 22, c.ink)))) + R(0, 490, 800, 310, c.plum) + person('moss', 340, 620, 1.35, 'open', 'flat') + G(500, 560, 1, L('M-20 120L120 -240', c.sod, 26) + L('M-20 120L120 -240', c.ink, 4) + R(104, -290, 34, 66, c.sod, 'rx="8" transform="rotate(21 120 -250)"')) + record(520, 560, 84, c.white) + R(0, 610, 800, 190, c.ink) + times(16, (i) => R(20 + i * 49, 640, 38, 160, [c.white, c.pink, c.ice, c.sod][i % 4])),
  blackout: () => bg(c.ink) + O(400, 470, 330, c.plum) + O(400, 470, 220, c.uv) + O(400, 470, 120, c.ice, 'opacity=".5"') + person('priya', 400, 640, 1.45, 'open', 'flat') + G(400, 600, 1, R(-190, 0, 380, 90, c.white, 'rx="6"') + times(14, (i) => R(-180 + i * 26, 40, 22, 46, c.ink)) + L('M-150 14h90M-40 20h70M60 12h100', c.pink, 6)) + L('M520 470L444 590', c.sod, 16) + O(440, 594, 20, c.white) + O(440, 594, 40, c.ice, 'opacity=".5"') + crowd(690, '#0f0826', 3, false),
  arch: () => arches() + speaker(104, 356, 120, 370, c.plum) + speaker(576, 356, 120, 370, c.plum) + person('moss', 250, 720, 0.9) + person('danny', 350, 720, 0.86, 'closed') + person('sunna', 455, 720, 0.86, 'closed', 'sing') + person('priya', 560, 720, 0.86) + R(0, 715, 800, 90, c.ink),
  stage: () => bg(c.ink) + [90, 260, 540, 710].map((x, i) => beam(x, -10, 200 + i * 70 - 90, 200 + i * 130 + 60, [c.side, c.pink, c.side, c.uv][i], 0.75)).join('') + R(0, 0, 800, 34, c.plum) + person('moss', 160, 580, 1.05) + person('priya', 640, 580, 1.02) + person('danny', 510, 560, 0.85, 'closed') + person('sunna', 360, 610, 1.3, 'closed', 'sing') + mic(300, 470, 1.1, 22) + crowd(640, '#0f0826', 19),
  roof: () => bg(c.uv) + O(570, 220, 90, c.white) + O(540, 200, 16, c.ice) + O(600, 250, 24, c.ice) + skyline(560, c.plum, 53, { max: 180 }) + P('M0 620L800 560V800H0Z', c.ink) + times(3, (i) => G(90 + i * 260, 470 - i * 14, 1, R(0, 0, 90, 160, c.brick) + R(-8, -10, 106, 20, c.ink) + R(12, -46, 24, 40, c.sod) + R(54, -46, 24, 40, c.sod))) + standing('sunna', 260, 560, 0.72, 'open', 'flat') + standing('danny', 500, 552, 0.74, 'open', 'flat'),
  van: () => bg() + O(620, 190, 80, c.white) + P('M0 470Q200 380 420 460T810 430V800H0Z', c.mint) + P('M0 560Q300 470 810 560V800H0Z', c.ink) + times(6, (i) => R(20 + i * 150, 690, 90, 14, c.white)) + G(130, 330, 1, R(0, 0, 400, 250, c.white, 'rx="18"') + P('M400 60H470L540 160V250H400Z', c.white) + P('M414 78H462L516 156H414Z', c.ink) + R(0, 170, 540, 14, c.pink) + O(110, 254, 48, c.ink) + O(110, 254, 20, c.ice) + O(430, 254, 48, c.ink) + O(430, 254, 20, c.ice) + R(40, 30, 150, 80, c.ink, 'rx="8"') + R(210, 30, 150, 80, c.ink, 'rx="8"') + G(114, 110, 0.34, who.priya('closed', 'smile')) + G(286, 110, 0.34, who.sunna('open', 'smile')) + G(452, 158, 0.27, who.moss('open', 'flat')) + R(0, 109, 412, 61, c.white) + P('M412 156H540V170H412Z', c.white)),
  letter: () => bg() + R(0, 520, 800, 280, c.ink) + R(60, 380, 680, 170, c.plum, 'rx="16"') + R(250, 410, 300, 110, c.ink, 'rx="10"') + O(150, 464, 44, c.ink) + O(150, 464, 26, c.white) + O(650, 464, 44, c.ink) + O(650, 464, 26, c.white) +
    `<g transform="rotate(-9 400 380)">${R(170, 210, 460, 300, c.white)}${P('M170 210L400 400L630 210Z', '#e4def5')}${L('M170 510L340 350M630 510L460 350', '#cfc6ea', 5)}${R(548, 228, 62, 74, c.pink)}${O(579, 262, 18, c.white)}${L('M470 246q26 -16 52 0t52 0M470 266q26 -16 52 0t52 0', c.uv, 5)}</g>` + times(5, (i) => R(190 + i * 30, 640 - i * 6, 420 - i * 60, 14, [c.uv, c.pink, c.mint, c.sod, c.ice][i])),
  carver: () => bg() + R(0, 0, 800, 120, c.plum) + times(4, (i) => O(130 + i * 180, 120, 34, c.straw) + P(`M${96 + i * 180} 120L${20 + i * 180} 800H${240 + i * 180}L${164 + i * 180} 120Z`, c.white, 'opacity=".12"')) + speaker(270, 470, 260, 330) +
    G(400, 520, 1.45, body('#e9dfc4', 112) + P('M-40 -126L0 -40L40 -126L30 -142H-30Z', c.ink) + face('#eab894', '#c98f6c', 'open', 'smile') + P('M-49 -206C-50 -284 50 -284 49 -206C38 -240 -38 -240 -49 -206Z', '#6d6488')) +
    G(330, 540, 1, P('M-44 20L-10 120H26L60 20Z', c.ice) + [[-40, 0, c.pink], [-6, -28, c.sod], [34, -18, c.white], [62, 6, c.pink], [10, 4, c.mint]].map(([x, y, f]) => O(x, y, 24, f) + O(x, y, 9, c.straw)).join('')) + R(0, 700, 800, 100, c.ink) + speaker(60, 560, 120, 200, c.plum) + speaker(620, 560, 120, 200, c.plum),
  field: () => bg(c.ink) + times(26, (i) => O((i * 173) % 800, (i * 97) % 330, 3 + (i % 3), c.white)) + P('M0 420Q400 330 800 420V800H0Z', c.plum) + beam(400, 400, 330, 470, c.side, 0) + G(400, 400, 1, P('M0 0L-330 -390H-190Z', c.pink, 'opacity=".8"') + P('M0 0L-60 -400H60Z', c.side, 'opacity=".9"') + P('M0 0L330 -390H190Z', c.pink, 'opacity=".8"')) + speaker(230, 330, 100, 200, c.white) + speaker(470, 330, 100, 200, c.white) + person('danny', 400, 520, 0.8, 'closed') + R(330, 490, 140, 60, c.uv) + G(680, 400, 1, R(-40, -20, 90, 40, c.white, 'rx="8"') + R(-10, -34, 30, 14, c.ice)) + crowd(560, c.ink, 29) + crowd(660, '#0f0826', 71),
  dressing: () => bg() + R(70, 80, 380, 400, c.ink, 'rx="8"') + R(92, 102, 336, 356, c.ice) + times(5, (i) => O(82, 120 + i * 80, 15, c.straw) + O(440, 120 + i * 80, 15, c.straw)) + person('sunna', 260, 470, 1.1, 'open', 'flat') + R(0, 470, 470, 330, c.plum) + person('frances', 590, 760, 1.75, 'open', 'flat') + G(486, 560, 1, `<g transform="rotate(-12)">${R(-46, -30, 92, 58, c.white, 'rx="3"')}${R(-30, -12, 60, 7, c.ink)}${R(-30, 4, 36, 5, c.pink)}</g>`),
  dinner: () => bg(c.plum) + [180, 620].map((x) => R(x - 3, 0, 6, 150, c.sod) + P(`M${x - 70} 210L${x - 34} 146H${x + 34}L${x + 70} 210Z`, c.sod) + P(`M${x - 70} 210H${x + 70}L${x + 190} 800H${x - 190}Z`, c.sod, 'opacity=".22"')).join('') + chair(250, 560, 1.5, c.ink) + person('sunna', 250, 590, 1.1, 'open', 'flat') + chair(560, 560, 1.5, c.ink) + person('frances', 560, 590, 1.1) + table(580) + `<ellipse cx="250" cy="680" rx="84" ry="24" fill="${c.ice}"/><ellipse cx="560" cy="680" rx="84" ry="24" fill="${c.ice}"/>` + G(405, 660, 1, R(-46, -70, 92, 118, c.white, `stroke="${c.ink}" stroke-width="5"`) + times(5, (i) => R(-30, -50 + i * 16, 60 - (i % 2) * 18, 5, c.ink)) + R(-30, 34, 30, 5, c.pink)),
  fjord: () => bg(c.ice) + O(120, 160, 5, c.white) + O(620, 120, 5, c.white) + O(500, 90, 4, c.white) + mountains(c.white, c.uv) + G(560, 470, 1, P('M0 0L64 -52L128 0V90H0Z', c.brick) + R(24, 24, 32, 32, c.straw) + R(76, 24, 32, 32, c.straw)) + G(150, 500, 0.8, P('M0 0L64 -52L128 0V80H0Z', c.white) + R(44, 24, 40, 32, c.sod)) + quay() + person('sunna', 400, 730, 0.85, 'open', 'flat'),
  kettle: () => bg() + O(400, 400, 330, c.white) + G(400, 470, 1.5, L('M-70 -110C-60 -190 60 -190 70 -110', c.ink, 18) + P('M-110 70C-130 -40 -90 -110 0 -110S130 -40 110 70Z', c.uv) + P('M96 -20L170 -76L186 -56L112 40Z', c.uv) + O(0, -116, 16, c.pink) + L('M-70 -40Q-60 -78 -26 -86', c.ice, 9) + L('M192 -88q-14 -26 4 -44t0 -44', c.ink, 8)) + [150, 290, 510, 650].map((x, i) => mug(x, 676, 1, [c.pink, c.ink, c.mint, c.uv][i])).join(''),
  row: () => bg(c.brick) + P('M430 0L350 300L440 330L330 800H820V0Z', c.uv) + person('danny', 200, 660, 1.6, 'open', 'flat') + G(590, 660, 1.5, who.sunna('closed', 'flat')) + P('M430 0L350 300L440 330L330 800L400 790L510 300L410 270L480 0Z', c.white),
  office_night: () => river(c.ink, 61, c.sod) + R(250, 90, 300, 470, c.plum) + windows(276, 120, 6, 9, 30, 30, 14, 16, (k, r) => (r === 0 && k === 4 ? c.straw : c.ink)) + R(452, 120, 30, 30, c.straw) + O(467, 135, 54, c.straw, 'opacity=".25"') + R(0, 700, 800, 100, c.ink) + times(20, (i) => R(i * 42, 640, 8, 64, c.white)) + R(0, 630, 800, 14, c.white) + back('danny', 400, 800, 1.15),
  bridge: () => river(c.side, 77, null) + G(560, 470, 1, P('M-70 0V-96C-70 -150 70 -150 70 -96V0Z', c.white) + R(-6, -190, 12, 60, c.white) + O(0, -190, 9, c.sod) + R(-90, -40, 180, 44, c.white)) + P('M0 560H800V600H0Z', c.white) + times(4, (i) => P(`M${i * 220 - 60} 600h40q90 -0 0 0V800h-40Z`, c.white) + L(`M${i * 220 - 10} 690Q${i * 220 + 90} 600 ${i * 220 + 160} 690`, c.white, 18)) + times(28, (i) => R(i * 30, 500, 6, 62, c.white)) + R(0, 492, 800, 12, c.white) + back('danny', 320, 620, 0.95) + back('sunna', 470, 620, 0.92),
  office: () => bg(c.ice) + skyline(470, c.uv, 83, { lit: c.white, max: 150 }) + R(0, 470, 800, 60, c.mint) + times(5, (i) => R(i * 198 - 6, 0, 12, 560, c.ink)) + R(0, 548, 800, 16, c.ink) + [170, 325, 480, 635].map((x) => chair(x, 620, 1, c.pink)).join('') + table(600) + [200, 335, 470, 605].map((x) => `<g transform="translate(${x} 680) skewX(-6)">${R(-44, -34, 88, 64, c.ink, 'rx="3"')}${R(-34, -24, 50, 6, c.white)}</g>${L(`M${x + 54} 700l22 -44`, c.sod, 8)}`).join(''),
  pen: () => bg() + `<g transform="rotate(-7 400 420)">${R(170, 110, 460, 620, c.white)}${times(9, (i) => R(214, 170 + i * 38, 372 - ((i * 53) % 130), 11, c.ink, 'opacity=".85"'))}${L('M214 640H400', c.ink, 5)}${T(214, 626, 40, '×', c.pink)}</g>` + `<g transform="translate(560 540) rotate(38)">${R(-20, -330, 40, 260, c.uv, 'rx="10"')}${R(-20, -140, 40, 16, c.sod)}${P('M-20 -72H20L0 6Z', c.ink)}${O(0, -36, 5, c.white)}</g>`,
  chairs: () => bg(c.ice) + skyline(470, c.uv, 83, { lit: null, max: 150 }) + R(0, 470, 800, 60, c.mint) + times(5, (i) => R(i * 198 - 6, 0, 12, 560, c.ink)) + R(0, 548, 800, 16, c.ink) + [170, 325, 480, 635].map((x, i) => chair(x, 620, 1, i === 1 ? c.pink : c.ink)).join('') + person('sunna', 325, 620, 0.85, 'open', 'flat') + table(600) + G(480, 690, 1, R(-30, -90, 60, 94, c.ice, `rx="6" stroke="${c.ink}" stroke-width="5"`) + O(4, -46, 16, c.straw) + O(4, -46, 9, c.white)),
  end_white: () => bg() + times(12, (i) => `<path d="M400 400L${400 + 800 * Math.cos((i * Math.PI) / 6)} ${400 + 800 * Math.sin((i * Math.PI) / 6)}L${400 + 800 * Math.cos((i * Math.PI) / 6 + 0.26)} ${400 + 800 * Math.sin((i * Math.PI) / 6 + 0.26)}Z" fill="${c.white}" opacity=".55"/>`) + record(400, 400, 290, c.white, [c.uv, c.pink, c.ink, c.sod].map((f, i) => L(`M${344 + (i % 2) * 8} ${352 + i * 30}q18 -14 34 0t34 0t${22 + i * 7} -4`, f, 7)).join('')),
  end_four: () => bg(c.sod) + train(-120, 250, 1.6) + R(0, 410, 800, 14, c.ink) + times(5, (i) => R(40 + i * 180, 424, 30, 400, c.uv)) + ['moss', 'danny', 'sunna', 'priya'].map((id, i) => back(id, 160 + i * 160, 790, 1.12)).join(''),
  end_north: () => bg(c.ice) + O(400, 214, 250, c.straw, 'opacity=".6"') + O(400, 214, 150, c.sod, 'opacity=".75"') + O(400, 214, 84, c.white) + P('M-20 560L150 300L270 420L390 260L560 430L650 340L830 560Z', c.uv) + P('M390 260L500 370L456 372L420 408L382 366L340 396L306 370Z', c.white) + P('M150 300L250 402L200 398L150 420L92 388Z', c.white) + quay() + back('danny', 340, 740, 0.85) + back('sunna', 460, 740, 0.83),
  end_solo: () => bg(c.ink) + skyline(600, c.plum, 97, { max: 380, chance: 0.3 }) + R(0, 600, 800, 200, c.plum) + bus(-30, 230, 1.2) + G(592, 344, 0.36, who.danny('open', 'flat')) + G(560, 690, 1, R(-10, 0, 280, 80, c.white, 'rx="20"') + P('M40 0L90 -52H210L250 0Z', c.ice) + O(50, 82, 28, '#0f0826') + O(220, 82, 28, '#0f0826')) + O(716, 170, 24, c.mint) + R(708, 60, 16, 540, c.ink) + R(690, 60, 52, 140, c.ink, 'rx="10"') + O(716, 170, 17, c.mint) + O(716, 128, 17, c.plum) + O(716, 88, 17, c.plum),
  end_tape: () => bg(c.ice) + mountains(c.white, c.uv) + R(0, 540, 800, 260, c.side) + R(0, 560, 800, 240, c.white) + G(400, 600, 1.35, R(-210, -140, 420, 270, c.ink, 'rx="20"') + R(-176, -110, 352, 130, c.white, 'rx="8"') + L('M-150 -78H-40', c.pink, 8) + L('M-150 -54H30', c.uv, 5) + R(-110, -34, 220, 64, c.plum, 'rx="32"') + O(-76, -2, 24, c.white) + O(76, -2, 24, c.white) + O(-76, -2, 10, c.ink) + O(76, -2, 10, c.ink) + P('M-130 130L-108 66H108L130 130Z', c.plum)),
  end_silence: () => bg(c.plum) + record(400, 430, 330, c.white, '') + L('M740 90V330L560 540', c.ice, 22) + O(740, 90, 46, c.ice) + P('M536 520l52 26l-40 38z', c.pink) + O(400, 430, 148, 'none', `stroke="${c.ink}" stroke-width="5" stroke-dasharray="3 26"`),
}

export function sceneArt(id, pov) {
  if (id === 'phonebox') return ART.phonebox().replace(PHONE, G(400, 660, 1.1, who[pov]('closed', 'flat')))
  return (ART[id] ?? ART.voice)()
}
