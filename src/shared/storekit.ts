// Ordering through Storekit, in the site's own design.
//
// Storekit publishes each venue's ordering as a small public endpoint
// (https://{host}/{venue}/api/mcp, JSON-RPC over POST, open to any origin).
// The page reads the live menu, each dish's choices and the pickup times
// from it, keeps the basket itself, and at the end hands Storekit a cart.
// Storekit answers with a link to its own checkout, already filled in with
// the basket and the pickup time, where the customer pays. Nothing is
// charged or ordered here.

/** Pence. */
export type Pence = number

export interface SkOption {
  id: string
  name: string
  cost: Pence
  available: boolean
}

export interface SkGroup {
  name: string
  required: boolean
  min: number
  max: number
  /** how many of the choices come free */
  free: number
  options: SkOption[]
}

export interface SkItem {
  /** missing when the dish can only be added on Storekit's own page */
  id?: string
  /** the name to print */
  name: string
  /** Storekit's own name for it, as the endpoint wants it */
  key: string
  category: string
  /** the base price; 0 for "from" prices, where a required choice carries the price */
  price: Pence
  /** "£13.00", or "from £4.20" */
  priceText: string
  available: boolean
  description: string
}

export interface SkDetail extends SkItem {
  groups: SkGroup[]
  /** choices that only Storekit's own page can take */
  onPageOnly: boolean
}

export interface SkCategory {
  /** Storekit's name, as the endpoint wants it */
  name: string
  /** the name to print, without the emoji */
  title: string
  slug: string
  items: SkItem[]
}

export interface SkMenu {
  accepting: boolean
  categories: SkCategory[]
}

export interface SkMethod {
  method: string
  minimum: Pence
  asap: boolean
  timeRequired: boolean
}

export interface SkFulfillment {
  accepting: boolean
  openNow: boolean
  hoursToday: string[]
  methods: SkMethod[]
  /** orders for a later time; without them, orders are only taken while open, to collect when ready */
  preorders: boolean
  /** when ordering next opens, from the venue's own hours */
  opensNext?: { day: string; time: string }
}

export interface SkDay {
  day: string
  first: string
  count: number
}

export interface SkSlot {
  time: string
  label: string
}

export interface SkProblem {
  code: string
  /** which line of the cart, when it is about one */
  line?: number
  /** Storekit's own words, kept for the console only */
  detail: string
}

export interface SkCart {
  url: string
  total?: Pence
  problems: SkProblem[]
}

export class StorekitError extends Error {}

/** "£13.00" → 1300; "from £4.20" → 420 */
export function pence(text: string | undefined): Pence {
  const m = (text ?? '').replace(/,/g, '').match(/(\d+(?:\.\d+)?)/)
  return m ? Math.round(parseFloat(m[1]) * 100) : 0
}

/** 1300 → "£13.00" */
export function money(p: Pence) {
  return `£${(p / 100).toFixed(2)}`
}

const EMOJI = /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{FE0F}\u{200D}\u{20E3}]/gu

/** Their till names, tidied for print: no emoji, no till markers (a trailing *), and no shouting. */
export function tidy(name: string) {
  const plain = name.replace(EMOJI, ' ').replace(/\*+\s*$/, '').replace(/\s+/g, ' ').trim()
  if (!plain) return name.trim()
  if (/[a-z]/.test(plain)) return plain[0].toUpperCase() + plain.slice(1)
  // ALL CAPS: sentence case, keeping short codes such as GF and S/S
  const words = plain.split(' ').map((w, i) => {
    if (/\//.test(w) || /^\(?[A-Z]{1,2}\)?$/.test(w)) return w
    const lower = w.toLowerCase()
    return i === 0 ? lower.replace(/[a-z]/, (c) => c.toUpperCase()) : lower
  })
  return words.join(' ')
}

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'menu'

/** Where a venue's endpoint lives, from its Storekit menu link. */
export function endpointFor(orderUrl: string) {
  try {
    const u = new URL(orderUrl)
    const slug = u.pathname.split('/').filter(Boolean)[0]
    return slug ? `${u.origin}/${slug}/api/mcp` : null
  } catch {
    return null
  }
}

/** A cart line as Storekit names it: ITEM(OPTION;OPTION) */
export function lineId(itemId: string, optionIds: string[]) {
  return optionIds.length ? `${itemId}(${optionIds.join(';')})` : itemId
}

interface Raw {
  [k: string]: unknown
}

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

/** The next time the venue's hours open, from its local time now: { day: YYYY-MM-DD, time: HH:mm }. */
export function nextOpening(hours: { dayOfWeek?: string; opens?: string }[], localNow: string, hint?: string) {
  const [date, clock = '00:00'] = localNow.split('T')
  const start = new Date(`${date}T00:00:00Z`)
  if (Number.isNaN(start.getTime())) return undefined
  for (let i = 0; i < 8; i++) {
    const d = new Date(start.getTime() + i * 86400000)
    const opens = hours
      .filter((h) => h.dayOfWeek === WEEKDAYS[d.getUTCDay()] && typeof h.opens === 'string')
      .map((h) => h.opens!.slice(0, 5))
      .filter((t) => i > 0 || t > clock.slice(0, 5))
      .sort()
    const time = hint && opens.includes(hint) ? hint : opens[0]
    if (time) return { day: d.toISOString().slice(0, 10), time }
  }
  return undefined
}

export function storekit(opts: { orderUrl: string; profile: string; source: string; itemTitle?: (name: string) => string }) {
  const endpoint = endpointFor(opts.orderUrl)
  let n = 0

  async function call<T>(name: string, args: object, signal?: AbortSignal): Promise<T> {
    if (!endpoint) throw new StorekitError('No Storekit link')
    const body = JSON.stringify({ jsonrpc: '2.0', id: ++n, method: 'tools/call', params: { name, arguments: args } })
    const send = () => fetch(endpoint, { method: 'POST', headers: { 'content-type': 'application/json' }, body, signal })
    // one more go after a dropped connection or a busy moment (a busy answer can
    // reach the page as a dropped connection, without the headers that let it be read)
    let res = await send().catch((e) => (signal?.aborted ? Promise.reject(e) : null))
    if (!res || res.status === 429 || res.status >= 500) {
      await new Promise((r) => setTimeout(r, 1500))
      if (signal?.aborted) throw new StorekitError('Cancelled')
      res = await send()
    }
    if (!res.ok) throw new StorekitError(`Storekit answered ${res.status}`)
    const json = (await res.json()) as { result?: { isError?: boolean; structuredContent?: unknown; content?: { text?: string }[] }; error?: { message?: string } }
    if (json.error) throw new StorekitError(json.error.message ?? 'Storekit error')
    const r = json.result
    const text = r?.content?.[0]?.text ?? ''
    if (!r || r.isError) throw new StorekitError(text || 'Storekit error')
    if (r.structuredContent) return r.structuredContent as T
    return JSON.parse(text) as T
  }

  const item = (x: Raw, category: string): SkItem => {
    const priceText = String(x.price ?? '').trim()
    return {
      id: typeof x.id === 'string' && x.id ? x.id : undefined,
      name: (opts.itemTitle ?? ((n: string) => n))(tidy(String(x.name ?? ''))),
      key: String(x.name ?? ''),
      category,
      price: /^from\b/i.test(priceText) ? 0 : pence(priceText),
      priceText,
      available: x.available !== false,
      description: String(x.description ?? '').trim(),
    }
  }

  async function menu(signal?: AbortSignal): Promise<SkMenu> {
    const m = await call<{ acceptingOrders?: boolean; categories?: Raw[] }>('get_menu', {}, signal)
    const cats = m.categories ?? []
    const out: SkCategory[] = []
    for (const c of cats) {
      const name = String(c.name ?? '')
      let items = Array.isArray(c.items) ? (c.items as Raw[]) : null
      // a very long menu comes back summarised: ask for the category in full
      if (!items) {
        const full = await call<{ categories?: Raw[] }>('get_menu', { category: name }, signal)
        items = (full.categories?.[0]?.items as Raw[] | undefined) ?? []
      }
      const title = tidy(name)
      let slug = slugify(title)
      while (out.some((o) => o.slug === slug)) slug += '-2'
      out.push({ name, title, slug, items: items.map((x) => item(x, name)) })
    }
    return { accepting: m.acceptingOrders !== false, categories: out.filter((c) => c.items.length) }
  }

  async function detail(it: SkItem, signal?: AbortSignal): Promise<SkDetail> {
    const x = await call<Raw>('get_item', { itemName: it.key, category: it.category }, signal)
    const groups = ((x.optionGroups as Raw[] | undefined) ?? []).map((g): SkGroup => {
      const choose = g.choose as number | { min?: number; max?: number } | undefined
      const required = g.required === true
      const max = typeof choose === 'number' ? choose : (choose?.max ?? 1)
      const min = typeof choose === 'number' ? (required ? choose : 0) : (choose?.min ?? (required ? 1 : 0))
      return {
        name: tidy(String(g.name ?? '')),
        required,
        min: Math.max(min, required ? 1 : 0),
        max: Math.max(max, 1),
        free: Number(g.freeChoices ?? 0) || 0,
        options: ((g.options as Raw[] | undefined) ?? [])
          .filter((o) => typeof o.id === 'string')
          .map((o) => ({ id: String(o.id), name: tidy(String(o.name ?? '')), cost: pence(String(o.extraCost ?? '0')), available: o.available !== false })),
      }
    })
    const fresh = item(x, it.category)
    // Storekit looks dishes up by name, so where two share a name it may answer
    // with the other one: that dish is then taken on Storekit's own page
    if (it.id && fresh.id && fresh.id !== it.id) return { ...it, groups: [], onPageOnly: true }
    return {
      ...fresh,
      // keep what the menu said if this answer left something out
      id: fresh.id ?? it.id,
      key: fresh.key || it.key,
      groups,
      // a required choice with nothing to choose can't be met here either
      onPageOnly: x.requiresChoicesOnPage === true || !(fresh.id ?? it.id) || groups.some((g) => g.required && !g.options.some((o) => o.available)),
    }
  }

  async function fulfillment(signal?: AbortSignal): Promise<SkFulfillment> {
    const f = await call<{ acceptingOrders?: boolean; openNow?: boolean; hoursToday?: string[]; methods?: Raw[]; acceptsPreOrders?: boolean; localNow?: string; opensNextAt?: string; openingHours?: { dayOfWeek?: string; opens?: string }[] }>('get_available_fulfillment', {}, signal)
    return {
      accepting: f.acceptingOrders !== false,
      openNow: f.openNow === true,
      hoursToday: f.hoursToday ?? [],
      preorders: f.acceptsPreOrders !== false,
      opensNext: f.localNow ? nextOpening(f.openingHours ?? [], f.localNow, f.opensNextAt) : undefined,
      methods: (f.methods ?? []).map((m) => ({
        method: String(m.method ?? ''),
        minimum: pence(String(m.minimumSpend ?? '0')),
        asap: m.asapAvailable === true,
        timeRequired: m.timeRequired !== false,
      })),
    }
  }

  /** The next few days that still have pickup times. */
  async function days(method: string, total: Pence, count: number, signal?: AbortSignal): Promise<SkDay[]> {
    const r = await call<{ nextAvailable?: { day: string; firstSlot?: { time: string }; slotCount?: number }[] }>('get_available_slots', { fulfillmentMethod: method, orderTotal: total, orderTotalItems: count }, signal)
    return (r.nextAvailable ?? []).filter((d) => (d.slotCount ?? 1) > 0).map((d) => ({ day: d.day, first: d.firstSlot?.time ?? '', count: d.slotCount ?? 0 }))
  }

  /** One day's pickup times. */
  async function slots(method: string, day: string, total: Pence, count: number, signal?: AbortSignal): Promise<SkSlot[]> {
    const r = await call<{ slots?: { time: string; label?: string }[] }>('get_available_slots', { fulfillmentMethod: method, day, orderTotal: total, orderTotalItems: count }, signal)
    return (r.slots ?? []).map((s) => ({ time: s.time, label: s.label ?? s.time }))
  }

  /** Hand the basket to Storekit; the answer is its checkout, filled in. Without a day and
   *  time, the order is to collect as soon as it's ready. */
  /** A basket on Storekit, and the link that opens it there; without `f`, the customer picks the time on Storekit. */
  async function cart(lines: { id: string; quantity: number }[], f?: { method: string; day?: string; time?: string }): Promise<SkCart> {
    const r = await call<{ continue_url?: string; totals?: { type: string; amount: number }[]; messages?: { type?: string; code?: string; content?: string; path?: string }[] }>('create_cart', {
      meta: { 'ucp-agent': { profile: opts.profile } },
      cart: { line_items: lines.map((l) => ({ item: { id: l.id }, quantity: l.quantity })), ...(f ? { fulfillment: f } : {}) },
    })
    // only ever send people on to a secure Storekit page
    if (!r.continue_url || !safeCheckout(r.continue_url)) throw new StorekitError('No checkout link')
    const problems = (r.messages ?? [])
      .filter((m) => m.type === 'error')
      .map((m) => {
        const at = m.path?.match(/line_items\[(\d+)\]/)
        return { code: m.code ?? 'error', line: at ? Number(at[1]) : undefined, detail: m.content ?? '' }
      })
    return { url: checkoutLink(r.continue_url, opts.source), total: r.totals?.find((t) => t.type === 'total')?.amount, problems }
  }

  return { ok: !!endpoint, menu, detail, fulfillment, days, slots, cart }
}

/** A checkout link we'll open: https, on Storekit's own domain. */
export function safeCheckout(url: string) {
  try {
    const u = new URL(url)
    return u.protocol === 'https:' && (u.hostname === 'storekit.com' || u.hostname.endsWith('.storekit.com'))
  } catch {
    return false
  }
}

/** Storekit's checkout link, credited to this website in the venue's own reports. */
export function checkoutLink(url: string, source: string) {
  try {
    const u = new URL(url)
    for (const k of [...u.searchParams.keys()]) if (k.startsWith('utm_')) u.searchParams.delete(k)
    u.searchParams.set('utm_source', source)
    u.searchParams.set('utm_medium', 'website')
    u.searchParams.set('utm_campaign', 'order-page')
    return u.toString()
  } catch {
    return url
  }
}

/* ---- dish photos ----
   The live menu comes without photos. The build reads them from the data
   Storekit's own page uses (scripts/storekit-photos.mjs) and writes each
   dish's photo id to a small file next to the site; the page links to the
   photos on Uploadcare, Storekit's image service, cut to size there. */

/** Each dish's photo id, by the dish's Storekit id (or "name:" and its name). */
export type SkPhotos = Record<string, string>

const PHOTO_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/

/** The dish photos from the last build; none at all if the file can't be read. */
export async function loadPhotos(url: string | undefined, signal?: AbortSignal): Promise<SkPhotos> {
  if (!url) return {}
  try {
    const res = await fetch(url, { signal })
    if (!res.ok) return {}
    const all = (await res.json()) as unknown
    if (!all || typeof all !== 'object') return {}
    return Object.fromEntries(Object.entries(all as Record<string, unknown>).filter((e): e is [string, string] => typeof e[1] === 'string' && PHOTO_ID.test(e[1])))
  } catch {
    return {}
  }
}

/** The sections Storekit only serves at certain times: day 1 (Monday) to 7 (Sunday), "HH:mm" */
export type SkHours = Record<string, { day: number; open: string; close: string }[]>

export async function loadHours(url: string | undefined, signal?: AbortSignal): Promise<SkHours> {
  if (!url) return {}
  try {
    const res = await fetch(url, { signal })
    if (!res.ok) return {}
    const all = (await res.json()) as unknown
    if (!all || typeof all !== 'object') return {}
    const ok = (h: unknown) => !!h && typeof h === 'object' && typeof (h as { day: unknown }).day === 'number' && /^\d\d:\d\d$/.test(String((h as { open: unknown }).open)) && /^\d\d:\d\d$/.test(String((h as { close: unknown }).close))
    return Object.fromEntries(Object.entries(all as Record<string, unknown>).filter((e): e is [string, SkHours[string]] => Array.isArray(e[1]) && e[1].every(ok)))
  } catch {
    return {}
  }
}

/** Whether a section is being served at this moment, and its hours today ("8am–3:15pm"); null when it's always served. */
export function servedNow(hours: SkHours, category: string, weekday: number, mins: number) {
  const list = hours[category.trim()]
  if (!list) return null
  const day = weekday === 0 ? 7 : weekday
  const m = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5))
  const today = list.filter((h) => h.day === day)
  const clock = (t: string) => {
    const x = m(t) % (24 * 60)
    const h = Math.floor(x / 60)
    return `${h % 12 || 12}${x % 60 ? ':' + String(x % 60).padStart(2, '0') : ''}${h < 12 ? 'am' : 'pm'}`
  }
  return {
    open: today.some((h) => mins >= m(h.open) && mins < m(h.close)),
    today: today.map((h) => `${clock(h.open)}–${clock(h.close)}`).join(', '),
  }
}

/** A dish's photo id, if it has one. */
export function photoOf(photos: SkPhotos, it: SkItem) {
  return (it.id && photos[it.id]) || photos['name:' + it.key.trim()] || undefined
}

/** A photo cut to w × h CSS pixels, with sharper copies for sharper screens. */
export function photoSrc(id: string, w: number, h: number) {
  const at = (k: number) => `https://ucarecdn.com/${id}/-/scale_crop/${w * k}x${h * k}/center/-/format/auto/-/quality/smart/`
  return { src: at(1), srcSet: `${at(1)} 1x, ${at(2)} 2x, ${at(3)} 3x` }
}
