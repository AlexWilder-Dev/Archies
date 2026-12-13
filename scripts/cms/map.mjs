// Turns the sites' content files into Sanity documents and back again.
// The seed script uses toDocs; the pull script uses fromDocs. The check
// script proves the round trip loses nothing.

import { readFileSync } from 'node:fs'

export const SITES = ['herne-hill', 'archway', 'hub']

/* ---- photos ------------------------------------------------------------
   In the content files a photo is one of the site's own, by name, or one
   uploaded in Sanity: { upload: its address on Sanity's image service, alt,
   focus }. In Sanity it's a sitePhoto: { existing } or { upload: image, alt }.
   Every photo on the sites sits in a named spot (src/shared/photo-spots.json);
   the content keeps only the spots that differ from the spot's own photo,
   caption and crop, while Sanity shows every spot with what's in it now. */

export const SPOTS = JSON.parse(readFileSync(new URL('../../src/shared/photo-spots.json', import.meta.url), 'utf8'))

/** the Sanity document type holding a site's spots (its id is photos-<site>) */
export const PHOTO_DOCS = { 'herne-hill': 'photosHerneHill', archway: 'photosArchway', hub: 'photosHub' }

/** https://cdn.sanity.io/images/p/d/abc-2000x1500.jpg → image-abc-2000x1500-jpg */
const assetRef = (url) => {
  const m = /\/([0-9a-z]+)-(\d+x\d+)\.([a-z]+)(?:\?|$)/i.exec(url)
  if (!m) throw new Error(`not a Sanity image address: ${url}`)
  return `image-${m[1]}-${m[2]}-${m[3]}`
}
/** image-abc-2000x1500-jpg → https://cdn.sanity.io/images/p/d/abc-2000x1500.jpg */
const assetUrl = (ref, cdn) => {
  const m = /^image-([0-9a-z]+)-(\d+x\d+)-([a-z]+)$/i.exec(ref)
  if (!m) throw new Error(`not a Sanity image: ${ref}`)
  return `${cdn}${m[1]}-${m[2]}.${m[3]}`
}
const pct = (n) => `${Math.round(n * 1000) / 10}%`

/** a content photo → a Sanity sitePhoto */
function toPhoto(ref) {
  if (!ref) return undefined
  if (typeof ref === 'string') return { _type: 'sitePhoto', existing: ref }
  const [x, y] = (ref.focus ?? '').split(' ').map((v) => parseFloat(v) / 100)
  return {
    _type: 'sitePhoto',
    upload: { _type: 'image', asset: { _type: 'reference', _ref: assetRef(ref.upload) }, ...(ref.focus ? { hotspot: { _type: 'sanity.imageHotspot', x, y, width: 1, height: 1 } } : {}) },
    alt: ref.alt,
  }
}
/** a Sanity sitePhoto → a content photo (an upload wins over a chosen photo) */
function fromPhoto(p, cdn) {
  const ref = p?.upload?.asset?._ref
  if (ref) {
    const h = p.upload.hotspot
    return { upload: assetUrl(ref, cdn), alt: p.alt ?? '', ...(h && typeof h.x === 'number' ? { focus: `${pct(h.x)} ${pct(h.y)}` } : {}) }
  }
  return p?.existing || undefined
}

const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null)

/** every sitePhoto in a Sanity document → a content photo */
function photosIn(v, cdn) {
  if (Array.isArray(v)) return v.map((x) => photosIn(x, cdn))
  if (v && typeof v === 'object') {
    if (v._type === 'sitePhoto') return fromPhoto(v, cdn) ?? null
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, photosIn(x, cdn)]))
  }
  return v
}

/** a site's spots as Sanity shows them: every spot, with the content's changes */
function toSpots(site, changes = {}) {
  const out = {}
  for (const d of SPOTS.filter((x) => x.site === site)) {
    const c = changes[d.key] ?? {}
    const photo = c.photo ?? d.photo
    const caption = c.caption ?? d.caption
    const position = c.position ?? d.position
    out[d.key] = { ...(photo ? { photo: toPhoto(photo) } : {}), ...(caption ? { caption } : {}), ...(position ? { position } : {}) }
  }
  return out
}
/** …and back (photos already turned back into content photos): only what differs from each spot's own */
function fromSpots(site, doc = {}) {
  const out = {}
  for (const d of SPOTS.filter((x) => x.site === site)) {
    const v = doc[d.key] ?? {}
    const photo = v.photo
    const c = {}
    if (photo && !same(photo, d.photo)) c.photo = photo
    if ((v.caption ?? '') !== (d.caption ?? '')) c.caption = v.caption ?? ''
    if (v.position && v.position !== d.position) c.position = v.position
    if (Object.keys(c).length) out[d.key] = c
  }
  return out
}

/** The address uploaded photos come from: Sanity's image service for a project and dataset. */
export const cdnFor = (projectId, dataset) => `https://cdn.sanity.io/images/${projectId}/${dataset}/`

const slug = (s) => s.replace(/^\/|\/$/g, '').replace(/[^a-z0-9]+/gi, '-').toLowerCase() || 'home'

/** give each object in an array the _key (and _type) Sanity needs */
const keyed = (arr, type, keyOf = (x, i) => x.id ?? `k${i}`) =>
  (arr ?? []).map((x, i) => ({ _key: String(keyOf(x, i)).replace(/[^a-zA-Z0-9_-]/g, '-'), _type: type, ...x }))

const item = (i) => ({ ...i, ...(i.prices ? { prices: keyed(i.prices, 'price', (_p, n) => `p${n}`) } : {}) })
const section = (s) => ({ ...s, items: keyed(s.items.map(item), 'menuItem') })
const dish = (d) => d

function venueDoc(site, c) {
  const v = c.venue
  return {
    _id: `venue-${site}`,
    _type: 'venue',
    site,
    ...v,
    hours: { ...v.hours, days: keyed(v.hours.days, 'openingDay', (d) => d.day) },
    hire: {
      ...v.hire,
      food: keyed(v.hire.food, 'foodOption'),
      spaces: keyed(
        v.hire.spaces.map((s) => ({ ...s, photo: toPhoto(s.photo), sittings: keyed(s.sittings, 'sitting'), details: keyed(s.details, 'fact', (_d, i) => `d${i}`) })),
        'hireSpace',
      ),
    },
    menuNotes: { serviceNote: c.menus?.serviceNote ?? '', dietKey: c.menus?.dietKey ?? '' },
    ...(c.announcement ? { announcement: { _type: 'announcement', ...c.announcement } } : {}),
  }
}

/** content files → Sanity documents */
export function toDocs(content) {
  const docs = []
  for (const site of SITES) {
    const c = content[site]
    if (!c) continue
    if (c.venue) docs.push(venueDoc(site, c))
    else
      docs.push({
        _id: `settings-${site}`,
        _type: 'settings',
        site,
        ...(c.announcement ? { announcement: { _type: 'announcement', ...c.announcement } } : {}),
        ...(c.company ? { company: c.company } : {}),
      })
    docs.push({ _id: `photos-${site}`, _type: PHOTO_DOCS[site], ...toSpots(site, c.photos) })
    ;(c.menus?.list ?? []).forEach((m, i) => docs.push({ _id: `menu-${site}-${m.id}`, _type: 'menu', site, order: i * 10, ...m, sections: keyed(m.sections.map(section), 'menuSection') }))
    ;(c.feasts ?? []).forEach((f, i) =>
      docs.push({
        _id: `feastMenu-${site}-${f.id}`,
        _type: 'feastMenu',
        site,
        order: i * 10,
        ...f,
        starters: keyed(f.starters.map(dish), 'feastDish'),
        mains: keyed(f.mains.map(dish), 'feastDish'),
        ...(f.dessert ? { dessert: keyed(f.dessert.map(dish), 'feastDish') } : {}),
      }),
    )
    c.pages.forEach((p, i) => docs.push({ _id: `page-${site}-${slug(p.path)}`, _type: 'page', site, order: i * 10, ...p }))
    c.events.forEach(({ id, ...e }) => docs.push({ _id: `event-${site}-${id}`, _type: 'event', site, ...e, ...(e.photo ? { photo: toPhoto(e.photo) } : {}) }))
  }
  return docs
}

/* ---- Sanity documents → content files -------------------------------- */

/** drop Sanity's own fields (_id, _key, _rev…) and empty values */
function clean(v) {
  if (Array.isArray(v)) return v.map(clean)
  if (v && typeof v === 'object') {
    const out = {}
    for (const [k, x] of Object.entries(v)) {
      if (k.startsWith('_') || x === null || x === undefined) continue
      out[k] = clean(x)
    }
    return out
  }
  return v
}

// optional flags that are off unless set, and optional lists that may be empty
const FLAGS = ['descItalic', 'closed', 'soldOut', 'feasts']
const LISTS = ['prices', 'diet', 'extras', 'columns', 'footer', 'spaces', 'sittings', 'dessert', 'doings']
function tidy(v) {
  if (Array.isArray(v)) return v.map(tidy)
  if (v && typeof v === 'object') {
    const out = {}
    for (const [k, x] of Object.entries(v)) {
      if (FLAGS.includes(k) && x === false) continue
      if (LISTS.includes(k) && Array.isArray(x) && x.length === 0) continue
      out[k] = tidy(x)
    }
    return out
  }
  return v
}

// keys in the order the content files keep them, so pulled files diff cleanly
const ORDER = {
  item: ['id', 'name', 'price', 'prices', 'note', 'desc', 'descItalic', 'diet', 'extras'],
  section: ['id', 'title', 'note', 'columns', 'items', 'footer'],
  menu: ['id', 'title', 'tab', 'served', 'food', 'sections', 'feasts'],
  feast: ['id', 'kicker', 'title', 'price', 'pp', 'starters', 'mains', 'sidesLead', 'sides', 'dessert'],
  dish: ['id', 'name', 'desc', 'diet'],
  page: ['path', 'title', 'description'],
  event: ['id', 'title', 'date', 'start', 'end', 'repeat', 'until', 'price', 'description', 'photo', 'link', 'linkText', 'soldOut'],
  venue: ['name', 'area', 'tagline', 'address', 'corner', 'nearby', 'phone', 'email', 'links', 'hours', 'booking', 'hire', 'press', 'market', 'doings'],
  announcement: ['text', 'link', 'linkText', 'from', 'until'],
}
function ordered(o, keys) {
  const out = {}
  for (const k of keys) if (k in o) out[k] = o[k]
  for (const k of Object.keys(o)) if (!(k in out)) out[k] = o[k]
  return out
}

const byOrder = (a, b) => (a.order ?? 0) - (b.order ?? 0)

/** Sanity documents → { 'herne-hill': content, archway: content, hub: content }.
    `cdn` is where uploaded photos are (cdnFor): their addresses go into the content. */
export function fromDocs(raw, cdn = '') {
  const docs = raw.filter((d) => !String(d._id).startsWith('drafts.') && !String(d._id).startsWith('versions.')).map((d) => photosIn(d, cdn))
  const out = {}
  for (const site of SITES) {
    const of = (type) => docs.filter((d) => d._type === type && d.site === site)
    const venue = of('venue')[0]
    const settings = of('settings')[0]
    const c = {}
    if (venue) {
      const { site: _s, order: _o, menuNotes, announcement: _a, ...v } = tidy(clean(venue))
      c.venue = ordered(
        {
          ...v,
          hire: { spaceHint: '', ...v.hire, spaces: (v.hire?.spaces ?? []).map((s) => ({ ...s, details: s.details ?? [] })) },
        },
        ORDER.venue,
      )
      c.menus = {
        serviceNote: menuNotes?.serviceNote ?? '',
        dietKey: menuNotes?.dietKey ?? '',
        list: of('menu')
          .sort(byOrder)
          .map((m) => {
            const { site: _x, order: _y, ...rest } = tidy(clean(m))
            return ordered(
              {
                ...rest,
                food: rest.food ?? false,
                sections: (rest.sections ?? []).map((s) =>
                  ordered({ ...s, items: (s.items ?? []).map((i) => ordered({ ...i, ...(i.prices ? { prices: i.prices.map((p) => ({ ...(p.label ? { label: p.label } : {}), price: p.price ?? '' })) } : {}) }, ORDER.item)) }, ORDER.section),
                ),
              },
              ORDER.menu,
            )
          }),
      }
      const feasts = of('feastMenu').sort(byOrder)
      if (feasts.length)
        c.feasts = feasts.map((f) => {
          const { site: _x, order: _y, ...rest } = tidy(clean(f))
          const dishes = (list) => (list ?? []).map((d) => ordered(d, ORDER.dish))
          return ordered({ ...rest, starters: dishes(rest.starters), mains: dishes(rest.mains), sides: rest.sides ?? [], ...(rest.dessert ? { dessert: dishes(rest.dessert) } : {}) }, ORDER.feast)
        })
    }
    c.pages = of('page')
      .sort(byOrder)
      .map((p) => ordered(tidy(clean({ ...p, site: undefined, order: undefined })), ORDER.page))
    c.events = of('event')
      .map((e) => ordered(tidy(clean({ ...e, id: String(e._id).replace(`event-${site}-`, ''), site: undefined })), ORDER.event))
      .sort((a, b) => (a.date + (a.start ?? '')).localeCompare(b.date + (b.start ?? '')))
    const ann = (venue ?? settings)?.announcement
    c.announcement = ann && ann.text ? ordered(tidy(clean(ann)), ORDER.announcement) : null
    const company = settings?.company && tidy(clean(settings.company))
    if (company && Object.keys(company).length) c.company = ordered(company, ['name', 'number', 'address', 'ico'])
    const photoDoc = docs.find((d) => d._type === PHOTO_DOCS[site])
    const photos = photoDoc ? fromSpots(site, clean(photoDoc)) : {}
    if (Object.keys(photos).length) c.photos = photos
    if (venue || settings || c.pages.length) out[site] = c
  }
  return out
}

/** what a content file must have before a build uses it */
export function problems(site, c) {
  const p = []
  if (!c) return [`${site}: nothing came back from Sanity`]
  if (!c.pages?.length) p.push(`${site}: no page titles`)
  if (site === 'hub') return p
  const v = c.venue
  if (!v) return [...p, `${site}: the restaurant’s details are missing`]
  for (const f of ['name', 'area', 'tagline', 'nearby', 'email']) if (!v[f]) p.push(`${site}: ${f} is empty`)
  if (v.hours?.days?.length !== 7) p.push(`${site}: opening hours need all seven days`)
  if (!v.hours?.lunchFrom) p.push(`${site}: lunch time is missing`)
  if (!v.hire?.spaces?.length) p.push(`${site}: private hire needs at least one space`)
  if (!c.menus?.list?.length) p.push(`${site}: no menus`)
  for (const m of c.menus?.list ?? []) if (!m.feasts && !m.sections?.length) p.push(`${site}: the ${m.title} menu is empty`)
  if (site === 'herne-hill' && !v.hours?.dinner?.days?.length) p.push(`${site}: dinner days are missing (the evening look depends on them)`)
  return p
}
