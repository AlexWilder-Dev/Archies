// One-off media pipeline for Herne Hill: renames the downloaded photos by what they show,
// resizes them for the web, traces the logo to SVG, and builds the icons and
// the social preview image. Originals live in intake/originals (gitignored).
//
//   npm run media            (only photos not made yet, or whose original changed)
//   npm run media -- --all   (every photo again)

import sharp from 'sharp'
import potrace from 'potrace'
import { promisify } from 'node:util'
import { mkdir, writeFile, readFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import opentype from 'opentype.js'
import { makePhotos } from './lib/photos.mjs'

const SRC = 'intake/originals'
const OUT = 'public/media'
const PUB = 'public'
await mkdir(OUT, { recursive: true })

const ORANGE = '#FFA443' // sampled from logo.png
const FASCIA = '#3B4229' // shopfront paintwork, darkened for contrast

// source file → descriptive name, and options (see lib/photos.mjs)
const photos = [
  ['p01.jpg', 'shopfront-railton-road'],
  // the two that fill the first screen, morning and evening
  ['p02.jpg', 'brunch-eggs-bloody-mary', { xl: true }],
  ['p03.jpg', 'banquette-candlelight'],
  ['p04.jpg', 'fried-calamari-charred-lemon'],
  ['p05-enlarged.jpg', 'cocktail-tajin-pineapple', { xl: true }],
  ['p06.jpg', 'choclitos-corn-ribs'],
  ['p07.jpg', 'tacos-pickled-onion'],
  ['p08.jpg', 'sharing-plates-spread'],
  ['p09-enlarged.jpg', 'steak-over-flames', { xl: true }],
  ['p10.jpg', 'eggs-green-red-salsa'],
  // crop to the flowers and glassware; the printed menu card carries guests' names
  ['hire1.jpg', 'party-table-dahlias', { crop: { left: 0, top: 0, width: 960, height: 800 } }],
  ['hire2.jpg', 'private-dining-room-mural'],
  ['hire3.jpg', 'arched-roof-dining-room'],
  ['ot.jpg', 'fascia-awning'],
  // from the restaurant's email of 11 December 2026
  ['email-1-arched-room-busy.png', 'arched-room-busy'],
  // the morning photo that fills the first screen; their file is 960px wide, enlarged 2×
  ['email-3-brunch-table-enlarged.jpg', 'brunch-table-burger-huevos', { xl: true }],
  ['email-4-fish-tacos.jpg', 'fish-tacos-lime'],
  ['email-8-feast-spread.jpg', 'feast-spread-overhead'],
]
// The restaurant's largest files of the steak and the Picante cocktail (1280px
// wide, from their Herne Hill photography folder: IG_GRID 070 and Picante)
// are too small to stay sharp across a big screen, so p09-enlarged and
// p05-enlarged are those files enlarged 2×. If full-size originals come, put
// them in as p09.jpg and p05.jpg and point these at them.

const MANIFEST = 'src/shared/media-manifest.json'
// keep the other sites' photos already in the shared manifest
const manifest = existsSync(MANIFEST) ? JSON.parse(await readFile(MANIFEST, 'utf8')) : {}
await makePhotos(photos, { src: SRC, out: OUT, manifest, all: process.argv.includes('--all') })
await writeFile(MANIFEST, JSON.stringify(manifest, null, 2) + '\n')

if (!existsSync(path.join(SRC, 'logo.png'))) {
  console.log('no logo.png in', SRC, '(kept the logo, icons and link preview as they are)')
  process.exit(0)
}

// ---- logo → SVG path -------------------------------------------------------
const logoFlat = await sharp(path.join(SRC, 'logo.png'))
  .flatten({ background: '#ffffff' })
  .png()
  .toBuffer()
const trace = promisify(potrace.trace)
const svgRaw = await trace(logoFlat, { threshold: 200, turdSize: 20, optTolerance: 0.4 })
const d = svgRaw.match(/ d="([^"]+)"/)[1]
const logoMeta = await sharp(path.join(SRC, 'logo.png')).metadata()
const logoSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${logoMeta.width} ${logoMeta.height}"><path fill="currentColor" fill-rule="evenodd" d="${d}"/></svg>\n`
await writeFile('src/shared/logo-path.json', JSON.stringify({ w: logoMeta.width, h: logoMeta.height, d }) + '\n')
await writeFile(path.join(OUT, 'archies-logo.svg'), logoSvg.replace('currentColor', ORANGE))
console.log('logo traced, path length', d.length)

// ---- icons from the arched "A" of the wordmark ------------------------------
const aGlyph = await sharp(path.join(SRC, 'logo.png'))
  .extract({ left: 0, top: 0, width: 164, height: 285 })
  .toBuffer()
async function icon(size, radius, out) {
  const glyphH = Math.round(size * 0.62)
  const g = await sharp(aGlyph).resize({ height: glyphH }).png().toBuffer()
  const gm = await sharp(g).metadata()
  const bg = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${radius}" fill="${FASCIA}"/></svg>`,
  )
  await sharp(bg)
    .composite([{ input: g, left: Math.round((size - gm.width) / 2), top: Math.round((size - gm.height) / 2) }])
    .png({ compressionLevel: 9 })
    .toFile(path.join(PUB, out))
  console.log('icon', out)
}
await icon(32, 7, 'favicon-32.png')
await icon(192, 40, 'icon-192.png')
await icon(512, 104, 'icon-512.png')
await icon(180, 0, 'apple-touch-icon.png') // iOS rounds its own corners

// ---- og.jpg: 1200×630 from the sharing-plates spread -----------------------
const fontPath = 'node_modules/@fontsource/comfortaa/files/comfortaa-latin-700-normal.woff'
const fontPath2 = 'node_modules/@fontsource/alegreya-sans/files/alegreya-sans-latin-500-normal.woff'
const fonts = {}
for (const f of [fontPath, fontPath2]) {
  if (!existsSync(f)) throw new Error('missing font ' + f)
  const b = await readFile(f)
  fonts[f] = opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength))
}
function textPath(fontFile, text, x, y, size, spacing = 0, fill = '#fff') {
  const font = fonts[fontFile]
  let cx = x
  let out = ''
  for (const ch of text) {
    const glyph = font.charToGlyph(ch)
    out += glyph.getPath(cx, y, size).toPathData(2)
    cx += (glyph.advanceWidth / font.unitsPerEm) * size + spacing
  }
  return `<path fill="${fill}" d="${out}"/>`
}

const ogPhoto = await sharp(path.join(SRC, 'p08.jpg'))
  .resize({ width: 1200 })
  .extract({ left: 0, top: 150, width: 1200, height: 630 })
  .toBuffer()

const logoW = 560
const scale = logoW / logoMeta.width
const overlay = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${FASCIA}" stop-opacity="0.97"/>
      <stop offset="0.52" stop-color="${FASCIA}" stop-opacity="0.86"/>
      <stop offset="0.78" stop-color="${FASCIA}" stop-opacity="0.0"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#g)"/>
  <g transform="translate(72 214) scale(${scale})"><path fill="${ORANGE}" fill-rule="evenodd" d="${d}"/></g>
  ${textPath(fontPath, 'HERNE HILL', 76, 186, 30, 9, '#F4E6D6')}
  ${textPath(fontPath2, 'All-day Latin American dining', 74, 352, 40, 0, '#F4E6D6')}
  ${textPath(fontPath2, 'Brunch · lunch · dinner · cocktails', 74, 404, 30, 0, '#E7C9A6')}
  <rect x="74" y="470" width="300" height="54" rx="27" fill="${ORANGE}"/>
  ${textPath(fontPath, '319–321 RAILTON RD', 98, 505, 19, 2.4, FASCIA)}
</svg>`
await sharp(ogPhoto)
  .composite([{ input: Buffer.from(overlay) }])
  .jpeg({ quality: 80, mozjpeg: true })
  .toFile(path.join(PUB, 'og/herne-hill.jpg'))
const ogMeta = await sharp(path.join(PUB, 'og/herne-hill.jpg')).metadata()
console.log('og.jpg', ogMeta.width, 'x', ogMeta.height, ogMeta.size ?? '')
