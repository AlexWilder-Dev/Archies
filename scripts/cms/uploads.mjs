// Before a build, after cms:pull: makes each photo uploaded in Sanity into the
// site's own photo files, as the site's other photos are: AVIF and WebP at each
// size (and the big sizes for one large enough to fill a screen), served from
// the site itself, so visitors never load photos from Sanity. Their sizes, main
// colour and descriptions (for screen readers) go to src/shared/media-uploads.json;
// the files themselves are made by each build and aren't kept in git.
//
// A photo already made from the same upload is skipped. Without uploads in the
// content, it does nothing.
//
//   npm run cms:uploads

import { existsSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'
import { makePhotos } from '../lib/photos.mjs'
import { SITES } from './map.mjs'

const SRC = 'intake/uploads'
const LIST = 'src/shared/media-uploads.json'

/** the name the site knows an upload by: "up-" and the start of Sanity's id for it (as in src/shared/spots.ts) */
function uploadName(url) {
  const id = /\/([0-9a-f]{12,})-\d+x\d+\.[a-z]+/i.exec(url)?.[1] ?? url.replace(/[^a-z0-9]/gi, '').slice(-16)
  return `up-${id.slice(0, 16).toLowerCase()}`
}

/** every uploaded photo anywhere in a content file */
function uploadsIn(v, out = []) {
  if (Array.isArray(v)) v.forEach((x) => uploadsIn(x, out))
  else if (v && typeof v === 'object') {
    if (typeof v.upload === 'string') out.push(v)
    else Object.values(v).forEach((x) => uploadsIn(x, out))
  }
  return out
}

const found = new Map()
for (const site of SITES) for (const u of uploadsIn(JSON.parse(await readFile(`content/${site}.json`, 'utf8')))) found.set(uploadName(u.upload), u)

// the last build's list, so photos already made are skipped; this build's lists only the uploads in use
const before = JSON.parse(await readFile(LIST, 'utf8').catch(() => '{}'))
const list = {}
let made = 0
for (const [name, u] of found) {
  const file = `${name}.jpg`
  if (!existsSync(path.join(SRC, file))) {
    // Sanity's image service sends a JPEG no wider than 3000px: plenty for the biggest size the site uses
    const url = new URL(u.upload)
    if (url.hostname === 'cdn.sanity.io') url.search = '?w=3000&fit=max&fm=jpg&q=92'
    const res = await fetch(url, { signal: AbortSignal.timeout(60000) }).catch((e) => ({ ok: false, status: e.message }))
    if (!res.ok) {
      // the build carries on: the spot keeps its own photo until the upload can be fetched
      console.warn(`${name}: couldn't fetch the upload (${res.status}, ${url.host}); its spot keeps its own photo for now.`)
      continue
    }
    await mkdir(SRC, { recursive: true })
    await writeFile(path.join(SRC, file), Buffer.from(await res.arrayBuffer()))
  }
  // big enough to fill a sharp screen: make the large sizes too
  const { width = 0 } = await sharp(path.join(SRC, file)).metadata()
  const sizes = before[name] ? { [name]: before[name] } : {}
  await makePhotos([[file, name, { xl: width > 1600 }]], { src: SRC, manifest: sizes })
  const { alt: _old, ...size } = sizes[name]
  if (JSON.stringify(size) !== JSON.stringify({ ...before[name], alt: undefined })) made++
  list[name] = { ...size, alt: u.alt ?? '' }
}

const next = JSON.stringify(list, null, 2) + '\n'
if ((await readFile(LIST, 'utf8').catch(() => '')) !== next) await writeFile(LIST, next)
console.log(found.size ? `${found.size} uploaded photo${found.size === 1 ? '' : 's'} in the content; ${made} made now.` : 'No uploaded photos in the content.')
