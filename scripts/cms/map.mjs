// Turns the sites' content files into Sanity documents and back again.
// The seed script uses toDocs; the pull script uses fromDocs. The check
// script proves the round trip loses nothing.

export const SITES = ['herne-hill', 'archway', 'hub']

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
        v.hire.spaces.map((s) => ({ ...s, sittings: keyed(s.sittings, 'sitting'), details: keyed(s.details, 'fact', (_d, i) => `d${i}`) })),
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
    c.events.forEach(({ id, ...e }) => docs.push({ _id: `event-${site}-${id}`, _type: 'event', site, ...e }))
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

/** Sanity documents → { 'herne-hill': content, archway: content, hub: content } */
export function fromDocs(raw) {
  const docs = raw.filter((d) => !String(d._id).startsWith('drafts.') && !String(d._id).startsWith('versions.'))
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
