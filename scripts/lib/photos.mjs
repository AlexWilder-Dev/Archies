// Makes each photo's web files: AVIF and WebP at 360, 720, 960 and 1440px
// wide, and 1920 and 2400 for an `xl` photo (one that fills a big screen),
// and records its size and main colour in the shared manifest. A photo whose
// files were already made from the same original, the same way, is skipped
// (unless `all`); intake/made.json remembers how each was made.
//
// Each photo is [source file, name, options]:
//   xl    also make the 1920 and 2400 sizes
//   crop  [left, top, width, height] as fractions of the original, or
//         { left, top, width, height } in the original's pixels

import sharp from 'sharp'
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const MADE = 'intake/made.json'

export async function makePhotos(photos, { src, out = 'public/media', manifest, all = false }) {
  const record = existsSync(MADE) ? JSON.parse(readFileSync(MADE, 'utf8')) : {}
  for (const [file, name, opts = {}] of photos) {
    const from = path.join(src, file)
    if (!existsSync(from)) {
      if (!manifest[name]) throw new Error(`${from} is missing`)
      console.log('kept', name, `(${file} is not in ${src})`)
      continue
    }
    const widths = [360, 720, 960, 1440, ...(opts.xl ? [1920, 2400] : [])]
    const outs = widths.flatMap((w) => [`${name}-${w}.webp`, `${name}-${w}.avif`]).map((f) => path.join(out, f))
    const how = JSON.stringify({ from, size: statSync(from).size, opts })
    const made = manifest[name] && record[name] === how && outs.every((o) => existsSync(o))
    if (made && !all) continue
    let buf = await sharp(from).rotate().toBuffer()
    if (opts.crop) {
      const { width, height } = await sharp(buf).metadata()
      const c = opts.crop
      const box = Array.isArray(c) ? { left: Math.round(c[0] * width), top: Math.round(c[1] * height), width: Math.round(c[2] * width), height: Math.round(c[3] * height) } : c
      buf = await sharp(buf).extract(box).toBuffer()
    }
    // (sharp leaves out the camera's metadata: location, serial numbers and so on)
    const meta = await sharp(buf).metadata()
    for (const w of widths) {
      const size = { width: Math.min(w, meta.width), withoutEnlargement: true }
      await sharp(buf).resize(size).webp({ quality: 72, effort: 6 }).toFile(path.join(out, `${name}-${w}.webp`))
      await sharp(buf).resize(size).avif({ quality: 50, effort: 5 }).toFile(path.join(out, `${name}-${w}.avif`))
    }
    const { dominant } = await sharp(buf).stats()
    manifest[name] = { w: meta.width, h: meta.height, tone: `rgb(${dominant.r},${dominant.g},${dominant.b})`, ...(opts.xl ? { xl: true } : {}) }
    console.log('photo', name, meta.width, 'x', meta.height)
    record[name] = how
    writeFileSync(MADE, JSON.stringify(record, null, 2) + '\n')
  }
  return manifest
}
