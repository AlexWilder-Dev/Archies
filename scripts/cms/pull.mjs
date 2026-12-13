// Before a build: fetch the published content from Sanity and write it to
// content/*.json, which the sites are built from. Without a Sanity project
// set up, it does nothing and the sites build from the files in the repo.
//
//   SANITY_PROJECT_ID=abc123 npm run cms:pull
//
// SANITY_DATASET (default production) and, for a private dataset,
// SANITY_READ_TOKEN can also be set.

import { readFile, writeFile } from 'node:fs/promises'
import { PHOTO_DOCS, SITES, cdnFor, fromDocs, problems } from './map.mjs'

const projectId = process.env.SANITY_PROJECT_ID
const dataset = process.env.SANITY_DATASET || 'production'
const token = process.env.SANITY_READ_TOKEN
const version = 'v2025-02-19'

if (!projectId) {
  console.log('Sanity is not set up (no SANITY_PROJECT_ID): building from content/*.json as it is.')
  process.exit(0)
}

const types = ['venue', 'settings', 'menu', 'feastMenu', 'event', 'page', ...Object.values(PHOTO_DOCS)]
const query = `*[_type in ${JSON.stringify(types)}]`
const host = token ? 'api.sanity.io' : 'apicdn.sanity.io'
// SANITY_API_URL is only for testing against a stand-in server
const base = process.env.SANITY_API_URL || `https://${projectId}.${host}`
const url = `${base}/${version}/data/query/${dataset}?query=${encodeURIComponent(query)}&perspective=published`

// a slow or flaky answer gets three tries, 20 seconds each, before the build gives up
async function get() {
  for (let attempt = 1; ; attempt++) {
    try {
      const r = await fetch(url, { headers: token ? { Authorization: `Bearer ${token}` } : {}, signal: AbortSignal.timeout(20000) })
      if (r.ok || r.status < 500 || attempt === 3) return r
    } catch (e) {
      if (attempt === 3) throw e
    }
    await new Promise((ok) => setTimeout(ok, attempt * 3000))
  }
}
const res = await get()
if (!res.ok) {
  console.error(`Sanity answered ${res.status} ${res.statusText}: ${(await res.text()).slice(0, 300)}`)
  process.exit(1)
}
const { result } = await res.json()
// uploaded photos are named by their address on Sanity's image service (SANITY_CDN_URL only for testing)
const content = fromDocs(result, process.env.SANITY_CDN_URL || cdnFor(projectId, dataset))

// never publish a half-empty site: stop the build and say what's missing
const issues = SITES.flatMap((s) => problems(s, content[s]))
// without its Photos document a site would quietly go back to its original photos and captions
for (const s of SITES) if (!result.some((d) => d._id === `photos-${s}`)) issues.push(`${s}: the Photos document is missing`)
if (issues.length) {
  console.error('The content in Sanity is not complete, so the sites were not rebuilt:\n  ' + issues.join('\n  '))
  process.exit(1)
}

/** `next` with its keys in the order `prev` has them (Sanity returns its own order), so a pull only shows real changes */
function like(next, prev) {
  if (Array.isArray(next)) return next.map((x, i) => like(x, Array.isArray(prev) ? prev[i] : undefined))
  if (!next || typeof next !== 'object') return next
  const keys = prev && typeof prev === 'object' && !Array.isArray(prev) ? Object.keys(prev).filter((k) => k in next) : []
  for (const k of Object.keys(next)) if (!keys.includes(k)) keys.push(k)
  return Object.fromEntries(keys.map((k) => [k, like(next[k], prev?.[k])]))
}

let changed = 0
for (const s of SITES) {
  const file = `content/${s}.json`
  const before = await readFile(file, 'utf8').catch(() => '')
  const next = JSON.stringify(like(content[s], before ? JSON.parse(before) : undefined), null, 2) + '\n'
  if (before !== next) {
    await writeFile(file, next)
    changed++
  }
}
console.log(`Pulled ${result.length} documents from Sanity (${projectId}/${dataset}); ${changed} content file${changed === 1 ? '' : 's'} changed.`)
