// Writes the sites' current content as a Sanity import file, so a new
// Sanity project starts with everything already in it.
//
//   npm run cms:seed
//   cd studio && npx sanity dataset import seed/content.ndjson production --replace

import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { SITES, toDocs } from './map.mjs'

const content = {}
for (const s of SITES) content[s] = JSON.parse(await readFile(`content/${s}.json`, 'utf8'))

const docs = toDocs(content)
await mkdir('studio/seed', { recursive: true })
await writeFile('studio/seed/content.ndjson', docs.map((d) => JSON.stringify(d)).join('\n') + '\n')

// the photos editors can pick for a hire space
const manifest = JSON.parse(await readFile('src/shared/media-manifest.json', 'utf8'))
await writeFile('studio/schemas/photos.json', JSON.stringify(Object.keys(manifest).sort(), null, 2) + '\n')

const count = docs.reduce((n, d) => ({ ...n, [d._type]: (n[d._type] ?? 0) + 1 }), {})
console.log('studio/seed/content.ndjson:', docs.length, 'documents', count)
