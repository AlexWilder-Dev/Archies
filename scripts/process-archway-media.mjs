// One-off media pipeline for Archie's Archway and the main Archie's site:
// renames the photos (from archieslondon.co.uk and the restaurant's own
// photography) by what they show, resizes
// them for the web, adds them to the shared manifest, and builds the link
// preview images for Archway and for the main site. Originals live in
// intake/archway (gitignored).
//
//   npm run media:archway            (only photos not made yet, or whose original changed)
//   npm run media:archway -- --all   (every photo again)

import sharp from 'sharp'
import { existsSync, statSync } from 'node:fs'
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import opentype from 'opentype.js'

const SRC = 'intake/archway'
const OUT = 'public/media'
const MANIFEST = 'src/shared/media-manifest.json'

// source file → descriptive name, and for the photo that fills the first
// screen: `xl` adds a 2400px size for big, sharp screens, and `crop` cuts an
// upright version out of a wide one (left, top, width, height, as fractions)
// (drive-* are the restaurant's own full-size files; where one is a photo the
// website already had, it replaces the website's smaller, recompressed copy)
const photos = [
  ['IMG_3993-scaled.jpg', 'aw-shopfront-yellow-columns'],
  ['drive-5b5a7183.jpg', 'aw-dining-room-hanging-plants'],
  ['Archies_HIRES_0047.jpg', 'aw-bar-chalkboards-plants'],
  ['5B5A5700-scaled-e1694515374674.jpg', 'aw-spritzes-on-the-bar'],
  ['drive-5b5a7302.jpg', 'aw-window-at-night'],
  ['ARCHIES_13_04_216949-scaled.jpg', 'aw-brunch-spread-overhead'],
  ['ARCHIES_13_04_217015-scaled.jpg', 'aw-burger-yellow-wall'],
  ['Archies_HIRES_0069.jpg', 'aw-espresso-martini-yellow'],
  ['Archies_HIRES_0071.jpg', 'aw-pink-drink-green-sill'],
  ['drive-vietnamese-salad.jpg', 'aw-salad-crispy-shallots'],
  ['Archies_HIRES_0099.jpg', 'aw-toast-avocado-poached-egg'],
  ['Archies_HIRES_0130.jpg', 'aw-basque-cheesecake'],
  ['Archies_HIRES_0131-Copy2.jpg', 'aw-sliced-steak'],
  ['IG-GRID-29-2-scaled.jpg', 'aw-brunch-table-bloody-mary'],
  ['IMG_2085.jpg', 'aw-dog-on-the-sofa'],
  ['IMG_5033-2-scaled.jpg', 'aw-brunch-for-two-tea'],
  ['IMG_6575-scaled.jpg', 'aw-dog-tea-outside'],
  ['Taco-night-2-scaled.jpg', 'aw-taco-night-candles'],
  // from the restaurant's own photography
  ['drive-5b5a7162.jpg', 'aw-shopfront-green-awning', { xl: true }],
  ['drive-5b5a7162.jpg', 'aw-shopfront-green-awning-tall', { xl: true, crop: [0.25, 0, 0.5, 1] }],
  ['drive-5b5a7184.jpg', 'aw-window-by-day'],
  ['drive-archies-09-01-233059.jpg', 'aw-busy-dining-room'],
  ['drive-5b5a6183.jpg', 'aw-bar-black-and-white'],
  ['drive-hires-0063.jpg', 'aw-bartender-shaking'],
  ['drive-hires-0024.jpg', 'aw-coffee-pastel-de-nata'],
  ['drive-hires-0027.jpg', 'aw-pastel-de-nata'],
  ['drive-blackberry-apple-french-toast.jpg', 'aw-french-toast-blackberry'],
  ['drive-huevos-rancheros.jpg', 'aw-huevos-rancheros'],
  ['drive-steak-and-eggs.jpg', 'aw-steak-and-eggs'],
  ['drive-steak-club-focaccia.jpg', 'aw-steak-club-focaccia'],
  ['drive-breakfast-burrito.jpg', 'aw-breakfast-burrito'],
  ['drive-full-english-burrito.jpg', 'aw-full-english-burrito'],
  ['drive-hec.jpg', 'aw-hec-bun'],
  ['drive-lebanese-wrap.jpg', 'aw-lebanese-chicken-wrap'],
  ['drive-avocado-toast-grid.jpg', 'aw-avocado-toast'],
  ['drive-matcha-latte.jpg', 'aw-matcha-latte'],
  ['drive-green-juice.jpg', 'aw-green-juice'],
  ['drive-ig-grid-21.jpg', 'aw-brunch-spread-table'],
]

const all = process.argv.includes('--all')
const manifest = JSON.parse(await readFile(MANIFEST, 'utf8'))
for (const [file, name, opts = {}] of photos) {
  const from = path.join(SRC, file)
  const widths = [360, 720, 960, 1440, ...(opts.xl ? [2400] : [])]
  const outs = widths.flatMap((w) => [`${name}-${w}.webp`, `${name}-${w}.avif`]).map((f) => path.join(OUT, f))
  const made = manifest[name] && !!manifest[name].xl === !!opts.xl && outs.every((o) => existsSync(o) && statSync(o).mtimeMs > statSync(from).mtimeMs)
  if (made && !all) continue
  let img = sharp(from).rotate()
  if (opts.crop) {
    const { width, height } = await sharp(await img.toBuffer()).metadata()
    const [l, t, w, h] = opts.crop
    img = sharp(await img.toBuffer()).extract({ left: Math.round(l * width), top: Math.round(t * height), width: Math.round(w * width), height: Math.round(h * height) })
  }
  // (sharp leaves out the camera's metadata: location, serial numbers and so on)
  const buf = await img.toBuffer()
  const meta = await sharp(buf).metadata()
  for (const w of widths) {
    await sharp(buf)
      .resize({ width: Math.min(w, meta.width), withoutEnlargement: true })
      .webp({ quality: 72, effort: 6 })
      .toFile(path.join(OUT, `${name}-${w}.webp`))
    await sharp(buf)
      .resize({ width: Math.min(w, meta.width), withoutEnlargement: true })
      .avif({ quality: 50, effort: 5 })
      .toFile(path.join(OUT, `${name}-${w}.avif`))
  }
  const { dominant } = await sharp(buf).stats()
  manifest[name] = { w: meta.width, h: meta.height, tone: `rgb(${dominant.r},${dominant.g},${dominant.b})`, ...(opts.xl ? { xl: true } : {}) }
  console.log('photo', name, meta.width, 'x', meta.height)
}
await writeFile(MANIFEST, JSON.stringify(manifest, null, 2) + '\n')

// ---- link preview images ----------------------------------------------------
const logo = JSON.parse(await readFile('src/shared/logo-path.json', 'utf8'))
const fonts = {}
for (const f of ['comfortaa-latin-700-normal.woff', 'alegreya-sans-latin-500-normal.woff']) {
  const pkg = f.startsWith('comfortaa') ? 'comfortaa' : 'alegreya-sans'
  const b = await readFile(`node_modules/@fontsource/${pkg}/files/${f}`)
  fonts[f] = opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength))
}
const SIGN = 'comfortaa-latin-700-normal.woff'
const TEXT = 'alegreya-sans-latin-500-normal.woff'
function text(font, s, x, y, size, spacing, fill, anchor = 'start') {
  const f = fonts[font]
  const width = [...s].reduce((w, ch) => w + (f.charToGlyph(ch).advanceWidth / f.unitsPerEm) * size + spacing, -spacing)
  let cx = anchor === 'middle' ? x - width / 2 : x
  let d = ''
  for (const ch of s) {
    const g = f.charToGlyph(ch)
    d += g.getPath(cx, y, size).toPathData(2)
    cx += (g.advanceWidth / f.unitsPerEm) * size + spacing
  }
  return `<path fill="${fill}" d="${d}"/>`
}
const mark = (x, y, w, fill) => `<g transform="translate(${x} ${y}) scale(${w / logo.w})"><path fill="${fill}" fill-rule="evenodd" d="${logo.d}"/></g>`

const YELLOW = '#EDB62A'
const GREEN = '#2E4A35'
const ORANGE = '#FFA443'
const NIGHT = '#15100B'

// Archway: the front of the café, its green awning and yellow columns, with the sign across a green band
{
  const photo = await sharp(path.join(SRC, 'drive-5b5a7162.jpg')).resize({ width: 1200 }).extract({ left: 0, top: 30, width: 1200, height: 630 }).toBuffer()
  const overlay = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0.45" stop-color="${GREEN}" stop-opacity="0"/><stop offset="0.72" stop-color="${GREEN}" stop-opacity="0.92"/><stop offset="1" stop-color="${GREEN}" stop-opacity="0.98"/></linearGradient></defs>
    <rect width="1200" height="630" fill="url(#g)"/>
    ${mark(70, 452, 560, YELLOW)}
    ${text(SIGN, 'ARCHWAY', 690, 515, 30, 11, '#F7F3EA')}
    ${text(TEXT, 'Brunch, coffee and plants · 36 Highgate Hill, N19', 690, 560, 26, 0, '#E6E9D2')}
  </svg>`
  await sharp(photo).composite([{ input: Buffer.from(overlay) }]).jpeg({ quality: 80, mozjpeg: true }).toFile('public/og/archway.jpg')
  console.log('og archway', (await sharp('public/og/archway.jpg').metadata()).size)
}

// The main site: both shopfronts side by side, one sign across them
{
  const left = await sharp('public/media/shopfront-railton-road-1440.webp').resize({ width: 600, height: 630, fit: 'cover', position: 'centre' }).toBuffer()
  const right = await sharp(path.join(SRC, 'drive-5b5a7162.jpg')).resize({ width: 600, height: 630, fit: 'cover', position: 'centre' }).toBuffer()
  const overlay = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0.35" stop-color="${NIGHT}" stop-opacity="0"/><stop offset="0.75" stop-color="${NIGHT}" stop-opacity="0.85"/><stop offset="1" stop-color="${NIGHT}" stop-opacity="0.95"/></linearGradient></defs>
    <rect width="1200" height="630" fill="url(#g)"/>
    <rect x="599" y="0" width="2" height="630" fill="${NIGHT}" opacity="0.6"/>
    ${mark(160, 420, 880, ORANGE)}
    ${text(SIGN, 'HERNE HILL', 300, 590, 22, 8, '#F4E9D8', 'middle')}
    ${text(SIGN, 'ARCHWAY', 900, 590, 22, 8, '#F4E9D8', 'middle')}
  </svg>`
  await sharp({ create: { width: 1200, height: 630, channels: 3, background: NIGHT } })
    .composite([{ input: left, left: 0, top: 0 }, { input: right, left: 600, top: 0 }, { input: Buffer.from(overlay) }])
    .jpeg({ quality: 80, mozjpeg: true })
    .toFile('public/og/archies.jpg')
  console.log('og archies', (await sharp('public/og/archies.jpg').metadata()).size)
}
