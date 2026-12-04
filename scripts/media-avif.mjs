// Adds an AVIF version of every photo at each width, alongside the WebP ones.
// AVIF is about a third smaller for the same look; browsers that can't show
// it use the WebP. The media scripts write both; this fills in existing photos.
//
//   node scripts/media-avif.mjs

import sharp from 'sharp'
import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'

const manifest = JSON.parse(await readFile('src/shared/media-manifest.json', 'utf8'))
let made = 0
for (const [name, m] of Object.entries(manifest)) {
  for (const w of [360, 720, 960, 1440]) {
    const out = `public/media/${name}-${w}.avif`
    if (existsSync(out)) continue
    await sharp(`public/media/${name}-1440.webp`)
      .resize({ width: Math.min(w, m.w), withoutEnlargement: true })
      .avif({ quality: 50, effort: 5 })
      .toFile(out)
    made++
  }
}
console.log('AVIF photos made:', made)
