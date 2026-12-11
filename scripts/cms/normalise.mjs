// Rewrites content/*.json in exactly the form the pull script writes, so the
// first pull from Sanity only shows real changes.
import { readFile, writeFile } from 'node:fs/promises'
import { SITES, fromDocs, toDocs } from './map.mjs'

const content = {}
for (const s of SITES) content[s] = JSON.parse(await readFile(`content/${s}.json`, 'utf8'))
// uploaded photos keep their address on Sanity's image service
const cdn = JSON.stringify(content).match(/"upload":"([^"]*\/)[^"/]*"/)?.[1] ?? ''
const back = fromDocs(toDocs(content), cdn)
for (const s of SITES) await writeFile(`content/${s}.json`, JSON.stringify(back[s], null, 2) + '\n')
console.log('content files normalised')
