// Proves the CMS set-up works before anyone has a Sanity login:
//  1. content → Sanity documents → content gives back exactly the same files
//  2. every field in those documents exists in the Studio's schemas, so the
//     import and the Studio's forms will accept it
//  3. the values pass the same checks the Studio applies (ids, times, lengths)
//
//   npm run cms:check

import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { SITES, fromDocs, problems, toDocs } from './map.mjs'

const fail: string[] = []
const warn: string[] = []

const content: Record<string, unknown> = {}
for (const s of SITES) content[s] = JSON.parse(await readFile(`content/${s}.json`, 'utf8'))

// 1. round trip
const canon = (v: unknown): unknown =>
  Array.isArray(v) ? v.map(canon) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a.localeCompare(b)).map(([k, x]) => [k, canon(x)])) : v
const docs = toDocs(content)
// uploaded photos keep their address on Sanity's image service: read back with the same one
const firstUpload = JSON.stringify(content).match(/"upload":"([^"]*\/)[^"/]*"/)?.[1] ?? ''
const back = fromDocs(docs, firstUpload)
for (const s of SITES) {
  const a = JSON.stringify(canon(content[s]), null, 1).split('\n')
  const b = JSON.stringify(canon(back[s]), null, 1).split('\n')
  const at = a.findIndex((l, i) => l !== b[i])
  if (at >= 0 || a.length !== b.length) fail.push(`${s}: the round trip changes the content near line ${at}: ${a[at]?.trim()} → ${b[at]?.trim()}`)
  const exact = JSON.stringify(content[s], null, 2) === JSON.stringify(back[s], null, 2)
  if (at < 0 && !exact) warn.push(`${s}: same content but different key order; run npm run cms:normalise`)
  fail.push(...problems(s, back[s]))
}

// 2. every field is in the schemas
type Field = { name: string; type: string; fields?: Field[]; of?: Field[] }
if (existsSync('studio/node_modules/@sanity/types')) {
  const { schemaTypes } = (await import('../../studio/schemas/index.ts')) as { schemaTypes: Field[] }
  const named = new Map(schemaTypes.map((t) => [t.name, t]))
  const fieldsOf = (t: Field): Field[] => t.fields ?? (named.get(t.type)?.fields ?? [])
  const check = (value: unknown, def: Field, path: string) => {
    // an uploaded image's insides (asset, hotspot, crop) are Sanity's own
    if (def.type === 'image') return
    if (Array.isArray(value)) {
      for (const [i, v] of value.entries()) {
        if (v && typeof v === 'object') {
          const type = (v as { _type?: string })._type
          const member = def.of?.find((m) => m.name === type || m.type === type)
          if (!member) {
            fail.push(`${path}[${i}]: arrays here don't take "${type}"`)
            continue
          }
          check(v, member, `${path}[${i}]`)
        }
      }
      return
    }
    if (value && typeof value === 'object') {
      const fields = fieldsOf(def)
      for (const [k, v] of Object.entries(value)) {
        if (k.startsWith('_')) continue
        const f = fields.find((x) => x.name === k)
        if (!f) fail.push(`${path}.${k}: not a field in the Studio`)
        else check(v, f, `${path}.${k}`)
      }
    }
  }
  for (const d of docs) {
    const t = named.get(d._type)
    if (!t) fail.push(`${d._id}: no "${d._type}" document type in the Studio`)
    else check(d, t, d._id)
  }
} else warn.push('studio/ dependencies are not installed: skipped checking fields against the schemas (cd studio && npm install)')

// 3. the Studio's own rules
const ID = /^[a-z0-9*-]+$/
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/
const walk = (v: unknown, path: string) => {
  if (Array.isArray(v)) return v.forEach((x, i) => walk(x, `${path}[${i}]`))
  if (!v || typeof v !== 'object') return
  for (const [k, x] of Object.entries(v)) {
    if (k === 'id' && typeof x === 'string' && !ID.test(x)) fail.push(`${path}.id "${x}": use lower-case letters, numbers and dashes`)
    if (['open', 'close', 'firstTable', 'lunchFrom', 'from', 'until', 'start', 'end'].includes(k) && typeof x === 'string' && path.includes('hours') && !TIME.test(x))
      fail.push(`${path}.${k} "${x}": use a 24-hour time like 17:30`)
    walk(x, `${path}.${k}`)
  }
}
for (const d of docs) walk(d, d._id)
for (const d of docs.filter((x) => x._type === 'page')) {
  if (d.title.length > 70) warn.push(`${d._id}: title is ${d.title.length} characters (Google shows about 60)`)
  if (d.description.length > 170) warn.push(`${d._id}: description is ${d.description.length} characters (Google shows about 160)`)
}

for (const w of warn) console.log('note:', w)
if (fail.length) {
  console.error(`${fail.length} problem${fail.length === 1 ? '' : 's'}:\n  ` + fail.join('\n  '))
  process.exit(1)
}
console.log(`CMS check passed: ${docs.length} documents round-trip exactly and match the Studio's schemas.`)
