// Gera os SVGs da identidade visual em xilogravura. Veja o README desta pasta.
const fs = require('fs')
const INK = '#2B1D14',
  PAPER = '#FFF8EC',
  BARRO = '#9A3412',
  BARRO_D = '#6E240B',
  OCRE = '#E3A13B'
const WHEEL =
  'M18.4,11.2L14.3,11.4L16.6,8.8C16.8,8.5 16.9,8 16.8,7.5C16.7,7.2 16.6,6.9 16.3,6.7L10.9,3.5C10.5,3.2 9.9,3.3 9.5,3.6L6.8,6.1C6.3,6.6 6.2,7.3 6.7,7.8C7.1,8.3 7.9,8.3 8.4,7.9L10.4,6.1L12.3,7.2L8.1,11.5C8,11.6 8,11.7 7.9,11.7C7.4,11.9 6.9,12.1 6.5,12.4L8,13.9C8.5,13.7 9,13.5 9.5,13.5C11.4,13.5 13,15.1 13,17C13,17.6 12.9,18.1 12.6,18.5L14.1,20C14.7,19.1 15,18.1 15,17C15,15.8 14.6,14.6 13.9,13.7L17.2,13.4L17,18.2C16.9,18.9 17.4,19.4 18.1,19.5H18.2C18.8,19.5 19.3,19 19.4,18.4L19.6,12.5C19.6,12.2 19.5,11.8 19.3,11.6C19,11.3 18.7,11.2 18.4,11.2M18,5.5A2,2 0 0,0 20,3.5A2,2 0 0,0 18,1.5A2,2 0 0,0 16,3.5A2,2 0 0,0 18,5.5M12.5,21.6C11.6,22.2 10.6,22.5 9.5,22.5C6.5,22.5 4,20 4,17C4,15.9 4.3,14.9 4.9,14L6.4,15.5C6.2,16 6,16.5 6,17C6,18.9 7.6,20.5 9.5,20.5C10.1,20.5 10.6,20.4 11,20.1L12.5,21.6Z'
const PIN = 'M12,2A7,7 0 0,0 5,9C5,14.25 12,22 12,22C12,22 19,14.25 19,9A7,7 0 0,0 12,2Z'

// Raios de sol em dente de serra, como na xilogravura
function rays(cx, cy, r1, r2, n, fill) {
  let d = ''
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * Math.PI,
      w = (Math.PI / n) * 0.62
    const p = (ang, r) =>
      `${(cx + r * Math.cos(ang)).toFixed(1)},${(cy + r * Math.sin(ang)).toFixed(1)}`
    const rr = i % 2 ? r2 : r2 - (r2 - r1) * 0.35
    d += `M${p(a - w, r1)}L${p(a, rr)}L${p(a + w, r1)}Z`
  }
  return `<path d="${d}" fill="${fill}"/>`
}
// Mandacaru: tronco e braços com traço grosso e frisos claros
function cactus(x, base, h, s, ink, light) {
  const w = 54 * s
  const left = `M${x},${base} V${base - h}`
  const armL = `M${x},${base - h * 0.45} H${x - 80 * s} V${base - h * 0.8}`
  const armR = `M${x},${base - h * 0.6} H${x + 74 * s} V${base - h * 0.95}`
  const st = `fill="none" stroke-linecap="round" stroke-linejoin="round"`
  const ribs = [left]
    .map((d) => `<path d="${d}" ${st} stroke="${light}" stroke-width="${5 * s}"/>`)
    .join('')
  return `<g><path d="${left} ${armL} ${armR}" ${st} stroke="${ink}" stroke-width="${w}"/>${light ? ribs : ''}</g>`
}
function ground(x1, x2, y, ink) {
  let g = ''
  const rows = [
    [0, 14],
    [34, 10],
    [62, 7],
    [86, 5],
  ]
  rows.forEach(([dy, sw], i) => {
    let d = `M${x1 + i * 30},${y + dy}`
    for (let x = x1 + i * 30; x < x2 - i * 30; x += 46)
      d += ` L${x + 23},${y + dy + (i % 2 ? 6 : -6)} L${x + 46},${y + dy}`
    g += `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`
  })
  return g
}
// Emblema: sol do sertão, mandacarus e o pino do mapa com o símbolo de acessibilidade
function emblem({ mono = false, ink = INK } = {}) {
  const sun = mono ? 'none' : OCRE,
    pin = mono ? 'none' : BARRO,
    hatch = mono ? ink : BARRO_D,
    hole = mono ? 'none' : PAPER
  const s = 25
  const pinT = `transform="translate(${512 - 12 * s},${430 - 9 * s}) scale(${s})"`
  let hatchLines = ''
  for (let i = -20; i < 40; i++)
    hatchLines += `<line x1="${520 + i * 24}" y1="200" x2="${520 + i * 24 - 600}" y2="800" stroke="${hatch}" stroke-width="7"/>`
  const ws = 8.2
  return `
  ${rays(512, 420, 262, 380, 28, ink)}
  <circle cx="512" cy="420" r="262" fill="${sun}" stroke="${ink}" stroke-width="16"/>
  ${mono ? '' : `<circle cx="512" cy="420" r="226" fill="none" stroke="${ink}" stroke-width="5" stroke-dasharray="4 18"/>`}
  ${cactus(205, 790, 290, 1, ink, mono ? '' : PAPER)}
  ${cactus(835, 790, 230, 0.85, ink, mono ? '' : PAPER)}
  ${ground(110, 914, 800, ink)}
  <defs><clipPath id="pinclip"><path d="${PIN}" ${pinT}/></clipPath><clipPath id="half"><rect x="545" y="0" width="600" height="1024"/></clipPath></defs>
  <path d="${PIN}" ${pinT} fill="${pin}"/>
  ${mono ? '' : `<g clip-path="url(#pinclip)"><g clip-path="url(#half)">${hatchLines}</g></g>`}
  <path d="${PIN}" ${pinT} fill="none" stroke="${ink}" stroke-width="${22 / s}" stroke-linejoin="round"/>
  <circle cx="512" cy="430" r="122" fill="${hole}" stroke="${ink}" stroke-width="12"/>
  <path d="${WHEEL}" fill="${ink}" transform="translate(${512 - 12 * ws},${430 - 12 * ws}) scale(${ws})"/>`
}
const svg = (w, h, body, bg) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${bg ? `<rect width="100%" height="100%" fill="${bg}"/>` : ''}${body}</svg>`
const scaleG = (body, k) =>
  `<g transform="translate(${512 * (1 - k)},${512 * (1 - k)}) scale(${k})">${body}</g>`

const out = {
  'icon.png': [1024, 1024, svg(1024, 1024, scaleG(emblem(), 0.86), PAPER)],
  'favicon.png': [1024, 1024, svg(1024, 1024, scaleG(emblem(), 0.95), PAPER)],
  'splash-icon.png': [1024, 1024, svg(1024, 1024, emblem())],
  'android-icon-foreground.png': [1024, 1024, svg(1024, 1024, scaleG(emblem(), 0.62))],
  'android-icon-monochrome.png': [
    1024,
    1024,
    svg(1024, 1024, scaleG(emblem({ mono: true, ink: '#000000' }), 0.62)),
  ],
  'android-icon-background.png': [1024, 1024, svg(1024, 1024, '', PAPER)],
  'images/emblema.png': [1024, 1024, svg(1024, 1024, emblem())],
  'images/emblema-mono.png': [1024, 1024, svg(1024, 1024, emblem({ mono: true, ink: '#000000' }))],
}
// Sertão (estados vazios): sol, mandacarus e chão, só em tinta preta para receber tintColor
out['images/sertao.png'] = [
  1024,
  640,
  svg(
    1024,
    640,
    `<g transform="translate(0,-260)">${rays(512, 560, 150, 230, 24, '#000')}<circle cx="512" cy="560" r="150" fill="none" stroke="#000" stroke-width="16"/>${cactus(260, 790, 300, 1, '#000', '')}${cactus(790, 790, 240, 0.85, '#000', '')}${ground(80, 944, 800, '#000')}</g>`,
  ),
]
// Faixa de cordel: bandeirinhas e losangos, para separar seções
let strip = ''
for (let x = 0; x < 1200; x += 60)
  strip += `<path d="M${x},6 L${x + 60},6 L${x + 30},46 Z" fill="#000"/><path d="M${x + 30},54 l6,6 l-6,6 l-6,-6 Z" fill="#000"/>`
out['images/cordel.png'] = [
  1200,
  72,
  svg(1200, 72, `<rect x="0" y="0" width="1200" height="6" fill="#000"/>${strip}`),
]
fs.writeFileSync('out.json', JSON.stringify(out))
