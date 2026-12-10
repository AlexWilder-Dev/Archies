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
// It also writes public/storekit/{site}-hours.json: the hours of any section
// Storekit only serves at certain times (Archway's lunch, say), so the order
// page can grey it out when it isn't being served. Storekit's live menu doesn't
// say, so these come from the same data.
//
// If Storekit can't be reached, or answers with a menu that looks half-loaded, the
// files already here (committed with the code) stay as they are.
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

async function storekitFor(slug) {
  const { venue } = await json(`${API}/venues/${encodeURIComponent(slug)}`)
  if (!Array.isArray(venue?.menu) || !venue.menu.length) throw new Error('no menus listed for ' + slug)
  const photos = {}
  const hours = {}
  for (const m of venue.menu) {
    // every section, including any not being served as the build runs
    const { categories } = await json(`${API}/categories/${encodeURIComponent(m.id)}?showAll=true&lang=en`)
    if (!Array.isArray(categories)) throw new Error('no categories in menu ' + m.id)
    for (const c of categories) {
      // Storekit's days run 1 (Monday) to 7 (Sunday)
      if (c.alwaysOpen === false && Array.isArray(c.hours) && c.hours.length)
        hours[String(c.name).trim()] = c.hours
          .map((h) => (h.openAllDay ? { day: h.day, open: '00:00', close: '24:00' } : { day: h.day, open: String(h.openTime).slice(0, 5), close: String(h.closeTime).slice(0, 5) }))
          .sort((a, b) => a.day - b.day || a.open.localeCompare(b.open))
      for (const p of c.products ?? []) {
        const id = UPLOADCARE.exec(p.image ?? '')?.[1]
        // plu is the id the live menu gives each dish; one without (which can only
        // be added on Storekit's own page) goes by its name
        if (id) photos[p.plu || 'name:' + String(p.name).trim()] = id
      }
    }
  }
  return { photos, hours }
}

/** Writes a file only when it has changed; says what happened. */
async function keep(file, data) {
  const next = JSON.stringify(data) + '\n'
  const before = await readFile(file, 'utf8').catch(() => '')
  if (before !== next) await writeFile(file, next)
  return before === next ? '' : ' (updated)'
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
    const { photos, hours } = await storekitFor(slug)
    const sorted = Object.fromEntries(Object.entries(photos).sort(([a], [b]) => a.localeCompare(b)))
    // an answer with far fewer photos than last time is a half-loaded menu, not a new one
    const had = Object.keys(JSON.parse((await readFile(file, 'utf8').catch(() => '')) || '{}')).length
    if (Object.keys(sorted).length < had / 2) {
      console.warn(`${site}: Storekit answered with ${Object.keys(sorted).length} dish photos (${had} last time); keeping the last ones.`)
      continue
    }
    const a = await keep(file, sorted)
    const b = await keep(`public/storekit/${site}-hours.json`, Object.fromEntries(Object.entries(hours).sort(([x], [y]) => x.localeCompare(y))))
    console.log(`${site}: ${Object.keys(sorted).length} dish photos${a}, ${Object.keys(hours).length} sections with serving hours${b}, from Storekit.`)
  } catch (e) {
    console.warn(`${site}: couldn't read Storekit's photos (${e.message}); keeping the last ones.`)
  }
}
