// Adds a 360px-wide version of every photo, below the 720 one, for photos
// shown small (the arches on the main site's first screen are about 100px
// wide on a phone). Only photos marked `small` offer it, and browsers pick it
// only when it is as sharp as a larger one.
// The media scripts now write all four sizes; this fills in existing photos.
//
//   node scripts/media-360.mjs

import sharp from 'sharp'
import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'

const manifest = JSON.parse(await readFile('src/shared/media-manifest.json', 'utf8'))
let made = 0
for (const [name, m] of Object.entries(manifest)) {
  const from = `public/media/${name}-1440.webp`
  const width = Math.min(360, m.w)
  for (const [format, encode] of [
    ['webp', (s) => s.webp({ quality: 74, effort: 6 })],
    ['avif', (s) => s.avif({ quality: 52, effort: 5 })],
  ]) {
    const out = `public/media/${name}-360.${format}`
    if (existsSync(out)) continue
    await encode(sharp(from).resize({ width, withoutEnlargement: true })).toFile(out)
    made++
  }
}
console.log('360px photos made:', made)
