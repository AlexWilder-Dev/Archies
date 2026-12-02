// Adds a 960px-wide version of every photo, between the 720 and 1440 ones,
// so phones (about 412px wide at 1.75–3× density) don't need the largest.
// The media scripts now write all three sizes; this fills in existing photos.
//
//   node scripts/media-960.mjs

import sharp from 'sharp'
import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'

const manifest = JSON.parse(await readFile('src/shared/media-manifest.json', 'utf8'))
let made = 0
for (const [name, m] of Object.entries(manifest)) {
  const out = `public/media/${name}-960.webp`
  if (existsSync(out)) continue
  const src = `public/media/${name}-1440.webp`
  await sharp(src)
    .resize({ width: Math.min(960, m.w), withoutEnlargement: true })
    .webp({ quality: 74, effort: 6 })
    .toFile(out)
  made++
}
console.log('960px photos made:', made)
