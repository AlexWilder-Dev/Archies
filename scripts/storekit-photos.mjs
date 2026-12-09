// Before a build: which dish photo goes with which dish on each restaurant's
// order page. The menu itself is read live from Storekit in the visitor's
// browser, but its photos only come with the data Storekit's own menu page
// uses, which browsers on other sites aren't allowed to read. So the build
// reads it and writes public/storekit/{site}.json: each dish's Storekit id
// (or name, for one without an id) with its photo's id on Uploadcare, Storekit's image service. The page
// links to the photos there, so the pictures themselves always come from
// Storekit; a new or changed photo shows after the next build (every
// morning, and whenever content is published).
//
// If Storekit can't be reached, the files from the last build stay as they are.
//
//   node scripts/storekit-photos.mjs

import { readFile, writeFile, mkdir } from 'node:fs/promises'

const SITES = ['herne-hill', 'archway']
const API = 'https://order.storekit.com/api'
const UPLOADCARE = /^https:\/\/ucarecdn\.com\/([0-9a-f-]{36})\//

async function json(url) {
  const res = await fetch(url, { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(15000) })
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} from ${url}`)
  return res.json()
}

async function photosFor(slug) {
  const { venue } = await json(`${API}/venues/${encodeURIComponent(slug)}`)
  if (!Array.isArray(venue?.menu) || !venue.menu.length) throw new Error('no menus listed for ' + slug)
  const photos = {}
  for (const m of venue.menu) {
    const { categories } = await json(`${API}/categories/${encodeURIComponent(m.id)}?showAll=false&lang=en`)
    if (!Array.isArray(categories)) throw new Error('no categories in menu ' + m.id)
    for (const c of categories)
      for (const p of c.products ?? []) {
        const id = UPLOADCARE.exec(p.image ?? '')?.[1]
        // plu is the id the live menu gives each dish; one without (which can only
        // be added on Storekit's own page) goes by its name
        if (id) photos[p.plu || 'name:' + String(p.name).trim()] = id
      }
  }
  return photos
}

await mkdir('public/storekit', { recursive: true })
for (const site of SITES) {
  const file = `public/storekit/${site}.json`
  const content = JSON.parse(await readFile(`content/${site}.json`, 'utf8'))
  const slug = /order\.storekit\.com\/([^/]+)/.exec(content.venue?.links?.orders ?? '')?.[1]
  if (!slug) {
    console.log(`${site}: no Storekit link, no photos.`)
    continue
  }
  try {
    const photos = await photosFor(slug)
    const sorted = Object.fromEntries(Object.entries(photos).sort(([a], [b]) => a.localeCompare(b)))
    const next = JSON.stringify(sorted) + '\n'
    const before = await readFile(file, 'utf8').catch(() => '')
    if (before !== next) await writeFile(file, next)
    console.log(`${site}: ${Object.keys(sorted).length} dish photos from Storekit${before === next ? '' : ' (updated)'}.`)
  } catch (e) {
    console.warn(`${site}: couldn't read Storekit's photos (${e.message}); keeping the last ones.`)
  }
}
