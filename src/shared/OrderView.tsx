import { LayoutGroup, m as motion } from 'framer-motion'
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { arrowKeys, smooth, useRoving, useStepFocus } from './a11y'
import { useLive, useNow } from './clock'
import { AMono } from './Marks'
import { lineId, loadHours, loadPhotos, money, photoOf, photoSrc, servedNow, storekit, type Pence, type SkCategory, type SkDay, type SkDetail, type SkFulfillment, type SkGroup, type SkItem, type SkHours, type SkMenu, type SkPhotos, type SkSlot } from './storekit'
import { DAY_NAMES, DAY_SHORT, addDays, fmtTime, formatKey, monthShort, parseKey } from './time'
import './styles/order.css'

export interface OrderConfig {
  venue: string
  /** the venue's Storekit menu link */
  orders: string
  /** this page's address, which Storekit asks callers to give */
  profile: string
  /** this site's host, for the venue's Storekit reports */
  source: string
  /** a g-* class for the page */
  ground: string
  lede: string
  pickupFrom: string
  nearby: string
  maps: string
  phone?: string
  tel?: string
  /** for allergy questions, where there's no phone */
  email?: string
  menuHref: string
  bookHref: string
  /** where the basket is kept in this browser */
  storageKey: string
  /** tidy a category name further for this venue */
  categoryTitle?: (title: string) => string
  /** tidy a dish name further for this venue (till codes and the like) */
  itemTitle?: (name: string) => string
  /** the order categories are shown in, by title; any not matched follow in Storekit's order */
  categoryOrder?: RegExp[]
  /** the dish photos from the last build (public/storekit/{site}.json) */
  photos?: string
  /** the serving hours of sections Storekit only serves at certain times, from the last build */
  hours?: string
  /** the venue takes orders to collect as soon as they're ready, not for a chosen time.
   *  Only for the words drawn before Storekit answers: its own answer decides. */
  asap?: boolean
}

interface Choice {
  id: string
  name: string
  cost: Pence
}

interface Line {
  /** item and choices: the same dish with the same choices shares a line */
  key: string
  itemId: string
  name: string
  base: Pence
  /** price of one, with its choices */
  unit: Pence
  options: Choice[]
  qty: number
}

interface Saved {
  v: 1
  at: number
  lines: Line[]
  /** when this basket last went to Storekit's checkout */
  sent?: number
}

type Notice = { text: string; link?: { href: string; label: string } }

const KEEP_FOR = 12 * 60 * 60 * 1000
const MAX_QTY = 20

const minsOf = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + (m || 0)
}
const plural = (n: number, one: string, many = one + 's') => `${n} ${n === 1 ? one : many}`

function load(key: string): Saved | null {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return null
    const s = JSON.parse(raw) as Saved
    if (s?.v !== 1 || !Array.isArray(s.lines) || Date.now() - s.at > KEEP_FOR) return null
    return s
  } catch {
    return null
  }
}

function save(key: string, s: Saved | null) {
  try {
    if (s && s.lines.length) window.localStorage.setItem(key, JSON.stringify(s))
    else window.localStorage.removeItem(key)
  } catch {
    /* private browsing: the basket lasts as long as the page */
  }
}

/** One of a dish with these choices; any free choices in a group are the first ones taken. */
function unitPrice(base: Pence, groups: SkGroup[], picked: Record<number, string[]>) {
  let p = base
  groups.forEach((g, gi) => {
    ;(picked[gi] ?? []).forEach((id, k) => {
      const o = g.options.find((x) => x.id === id)
      if (o && k >= g.free) p += o.cost
    })
  })
  return p
}

function ruleFor(g: SkGroup) {
  if (g.required) return g.max === 1 ? 'Choose one' : g.min === g.max ? `Choose ${g.min}` : `Choose ${g.min} to ${g.max}`
  if (g.max === 1 && g.options.length > 1) return 'Optional · choose one'
  if (g.max < g.options.length) return `Optional · up to ${g.max}`
  return 'Optional'
}

export function OrderView({ c }: { c: OrderConfig }) {
  const live = useLive()
  const now = useNow()
  const sk = useMemo(() => storekit({ orderUrl: c.orders, profile: c.profile, source: c.source, itemTitle: c.itemTitle }), [c.orders, c.profile, c.source, c.itemTitle])
  const [params, setParams] = useSearchParams()

  const [menu, setMenu] = useState<SkMenu | null>(null)
  const [ful, setFul] = useState<SkFulfillment | null>(null)
  const [photos, setPhotos] = useState<SkPhotos>({})
  const [hours, setHours] = useState<SkHours>({})
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  const [lines, setLines] = useState<Line[]>([])
  const [restored, setRestored] = useState(false)
  const [sentBefore, setSentBefore] = useState(false)
  const [notice, setNotice] = useState<Notice | null>(null)
  const [said, setSaid] = useState('')

  const [open, setOpen] = useState<SkItem | null>(null)
  const opener = useRef<HTMLElement | null>(null)
  const details = useRef(new Map<string, SkDetail>())

  const [days, setDays] = useState<SkDay[] | null>(null)
  const [day, setDay] = useState<string | null>(null)
  const [slots, setSlots] = useState<{ day: string; list: SkSlot[] } | null>(null)
  const [time, setTime] = useState<string | null>(null)
  const [slotsFailed, setSlotsFailed] = useState(false)
  const [timesFailed, setTimesFailed] = useState(false)
  const [refresh, setRefresh] = useState(0)
  const [sending, setSending] = useState(false)

  const top = useRef<HTMLDivElement>(null)
  const strip = useRef<HTMLDivElement>(null)
  const focus = useStepFocus()

  const checkout = params.get('step') === 'checkout' && lines.length > 0
  useRoving(top, checkout)

  // the live menu and how the venue takes orders, once the page is running
  useEffect(() => {
    if (!live) return
    if (!sk.ok) {
      setFailed(true)
      return
    }
    const ac = new AbortController()
    setFailed(false)
    // the photos come with the menu, so the rows don't shift when they arrive; but never hold it up
    const pics = Promise.race([loadPhotos(c.photos, ac.signal), new Promise<SkPhotos>((r) => window.setTimeout(() => r({}), 4000))])
    const times = Promise.race([loadHours(c.hours, ac.signal), new Promise<SkHours>((r) => window.setTimeout(() => r({}), 4000))])
    Promise.all([sk.menu(ac.signal), sk.fulfillment(ac.signal), pics, times])
      .then(([m, f, p, h]) => {
        setMenu(m)
        setFul(f)
        setPhotos(p)
        setHours(h)
      })
      .catch((e) => {
        if (!ac.signal.aborted) {
          console.warn('Storekit menu:', e)
          setFailed(true)
        }
      })
    return () => ac.abort()
  }, [live, sk, attempt, c.photos, c.hours])

  // the basket from earlier, in this browser
  useEffect(() => {
    if (!live) return
    const s = load(c.storageKey)
    if (s) {
      setLines(s.lines)
      setSentBefore(!!s.sent)
    }
    setRestored(true)
  }, [live, c.storageKey])

  useEffect(() => {
    if (restored) save(c.storageKey, { v: 1, at: Date.now(), lines, ...(sentBefore ? { sent: Date.now() } : {}) })
  }, [lines, restored, sentBefore, c.storageKey])

  // once the menu is in, the basket follows it: prices as they are now, and nothing that has sold out
  const checked = useRef<SkMenu | null>(null)
  useEffect(() => {
    if (!menu || !restored || checked.current === menu) return
    checked.current = menu
    const byId = new Map(menu.categories.flatMap((k) => k.items).flatMap((i) => (i.id ? [[i.id, i] as const] : [])))
    const gone: string[] = []
    const next = lines.flatMap((l) => {
      const it = byId.get(l.itemId)
      if (!it || !it.available) {
        gone.push(l.name)
        return []
      }
      return [{ ...l, name: it.name, base: it.price, unit: l.unit + it.price - l.base }]
    })
    if (gone.length) {
      setLines(next)
      setNotice({ text: `${gone.join(', ')} ${gone.length === 1 ? 'is' : 'are'} not available at the moment, so we’ve taken ${gone.length === 1 ? 'it' : 'them'} out of your order.` })
    } else if (next.some((l, i) => l.unit !== lines[i].unit || l.name !== lines[i].name)) setLines(next)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [menu, restored])

  // back from Storekit with the browser's back button: the page as it was, ready to go again
  useEffect(() => {
    const on = (e: PageTransitionEvent) => e.persisted && setSending(false)
    window.addEventListener('pageshow', on)
    return () => window.removeEventListener('pageshow', on)
  }, [])

  // an empty basket has nothing to check out
  useEffect(() => {
    if (restored && !lines.length && params.get('step')) setParams({}, { replace: true, state: { keepScroll: true } })
  }, [restored, lines.length, params, setParams])

  const count = lines.reduce((n, l) => n + l.qty, 0)
  const subtotal = lines.reduce((n, l) => n + l.unit * l.qty, 0)
  const method = ful?.methods.find((m) => /pick|collect/i.test(m.method)) ?? ful?.methods[0]
  const minimum = method?.minimum ?? 0
  const short = Math.max(0, minimum - subtotal)
  // a venue without pre-orders takes orders only while it's open, to collect as soon as they're ready
  const asapOnly = ful ? !ful.preorders : !!c.asap
  const asapNow = !!method && (method.asap || (!method.timeRequired && !!ful?.openNow))
  const accepting = !!menu?.accepting && !!ful?.accepting && !!method && (ful.preorders || asapNow)
  const inBasket = useMemo(() => {
    const m = new Map<string, number>()
    for (const l of lines) m.set(l.itemId, (m.get(l.itemId) ?? 0) + l.qty)
    return m
  }, [lines])

  const categories = useMemo(() => {
    const list = (menu?.categories ?? []).map((k): SkCategory => ({ ...k, title: c.categoryTitle ? c.categoryTitle(k.title) : k.title }))
    const order = c.categoryOrder
    if (!order?.length) return list
    const rank = (k: SkCategory) => {
      const i = order.findIndex((re) => re.test(k.title))
      return i < 0 ? order.length : i
    }
    return list.map((k, i) => ({ k, i })).sort((a, b) => rank(a.k) - rank(b.k) || a.i - b.i).map((x) => x.k)
  }, [menu, c])

  // pickup days, then the chosen day's times. Storekit weighs them by the size of
  // the order, read when asked rather than on every change, to keep requests few.
  const size = useRef({ subtotal: 0, count: 0 })
  size.current = { subtotal: lines.reduce((n, l) => n + l.unit * l.qty, 0), count: lines.reduce((n, l) => n + l.qty, 0) }
  useEffect(() => {
    if (!checkout || !method || asapOnly) return
    const ac = new AbortController()
    setSlotsFailed(false)
    sk.days(method.method, size.current.subtotal, size.current.count, ac.signal)
      .then((d) => {
        setDays(d)
        setDay((cur) => (cur && d.some((x) => x.day === cur) ? cur : (d[0]?.day ?? null)))
      })
      .catch((e) => {
        if (!ac.signal.aborted) {
          console.warn('Storekit days:', e)
          setSlotsFailed(true)
        }
      })
    return () => ac.abort()
  }, [checkout, method, asapOnly, sk, refresh])

  useEffect(() => {
    if (!checkout || !method || !day || asapOnly) return
    const ac = new AbortController()
    setTimesFailed(false)
    sk.slots(method.method, day, size.current.subtotal, size.current.count, ac.signal)
      .then((s) => {
        setSlots({ day, list: s })
        setTime((cur) => (cur && s.some((x) => x.time === cur) ? cur : null))
      })
      .catch((e) => {
        if (!ac.signal.aborted) {
          console.warn('Storekit times:', e)
          setTimesFailed(true)
        }
      })
    return () => ac.abort()
  }, [checkout, method, day, asapOnly, sk, refresh])

  // keep the chosen day in view on the strip
  useEffect(() => {
    const el = strip.current
    const on = el?.querySelector<HTMLElement>('[aria-checked="true"]')
    if (el && on) el.scrollTo({ left: on.offsetLeft - (el.clientWidth - on.offsetWidth) / 2, behavior: smooth() })
  }, [day, days])

  const toStage = (to: 'menu' | 'checkout') => {
    focus.arm()
    setNotice(null)
    setParams(to === 'checkout' ? { step: 'checkout' } : {}, { state: { keepScroll: true } })
    window.setTimeout(() => top.current?.querySelector('.order__grid')?.scrollIntoView({ behavior: smooth(), block: 'start' }), 40)
  }

  const openItem = (it: SkItem, el: HTMLElement) => {
    opener.current = el
    setOpen(it)
  }

  const closeItem = useCallback(() => {
    setOpen(null)
    const el = opener.current
    window.setTimeout(() => el?.focus({ preventScroll: true }), 0)
  }, [])

  const add = (d: SkDetail, options: Choice[], unit: Pence, qty: number) => {
    if (!d.id) return
    const key = lineId(d.id, options.map((o) => o.id).sort())
    setLines((ls) => {
      const at = ls.findIndex((l) => l.key === key)
      if (at >= 0) return ls.map((l, i) => (i === at ? { ...l, qty: Math.min(MAX_QTY, l.qty + qty) } : l))
      return [...ls, { key, itemId: d.id!, name: d.name, base: d.price, unit, options, qty }]
    })
    setSentBefore(false)
    setSaid(`Added ${qty > 1 ? `${qty} × ` : ''}${d.name} to your order.`)
  }

  const setQty = (key: string, qty: number) => {
    const l = lines.find((x) => x.key === key)
    if (!l) return
    if (qty <= 0) {
      // the last one out at checkout: the menu comes back, and the keyboard goes to its heading
      if (checkout && lines.length === 1) focus.arm()
      setLines((ls) => ls.filter((x) => x.key !== key))
      setSaid(`Removed ${l.name} from your order.`)
    } else {
      setLines((ls) => ls.map((x) => (x.key === key ? { ...x, qty: Math.min(MAX_QTY, qty) } : x)))
      setSaid(`${l.name}: ${qty}.`)
    }
  }

  // a dish Storekit only takes on its own page: carry the order so far there (or just open the menu)
  const toStorekit = async () => {
    if (!lines.length) return window.location.assign(c.orders)
    try {
      const r = await sk.cart(lines.map((l) => ({ id: lineId(l.itemId, l.options.map((o) => o.id)), quantity: l.qty })))
      save(c.storageKey, { v: 1, at: Date.now(), lines, sent: Date.now() })
      setSentBefore(true)
      window.location.assign(r.url)
    } catch {
      window.location.assign(c.orders)
    }
  }

  const startAgain = () => {
    setLines([])
    setSentBefore(false)
    setNotice(null)
    setSaid('Your order is empty.')
  }

  // only a time offered on the chosen day counts, never one left over from another day
  const timed = !!day && !!time && slots?.day === day && slots.list.some((s) => s.time === time)
  const ready = checkout && accepting && (asapOnly || timed) && short === 0 && !sending

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!ready || !method || (!asapOnly && (!day || !time))) return
    setSending(true)
    setNotice(null)
    try {
      const r = await sk.cart(
        lines.map((l) => ({ id: lineId(l.itemId, l.options.map((o) => o.id)), quantity: l.qty })),
        asapOnly ? { method: method.method } : { method: method.method, day: day!, time: time! },
      )
      if (!r.problems.length) {
        save(c.storageKey, { v: 1, at: Date.now(), lines, sent: Date.now() })
        setSentBefore(true)
        window.location.assign(r.url)
        return
      }
      console.warn('Storekit:', r.problems.map((p) => p.detail).join(' '))
      const soldOut = new Set(r.problems.filter((p) => p.code === 'unavailable' && p.line !== undefined).map((p) => p.line!))
      const timeGone = r.problems.some((p) => /fulfil|slot|time/i.test(p.code))
      const other = r.problems.some((p) => !(p.code === 'unavailable' && p.line !== undefined) && !/fulfil|slot|time/i.test(p.code))
      const parts: string[] = []
      if (soldOut.size) {
        const names = lines.filter((_, i) => soldOut.has(i)).map((l) => l.name)
        setLines((ls) => ls.filter((_, i) => !soldOut.has(i)))
        parts.push(`Sorry, ${names.join(', ')} ${names.length === 1 ? 'has' : 'have'} just sold out, so we’ve taken ${names.length === 1 ? 'it' : 'them'} out.`)
      }
      if (timeGone && asapOnly) parts.push('We’ve just stopped taking orders for collection. Please try again later.')
      else if (timeGone) {
        setTime(null)
        setRefresh((n) => n + 1)
        parts.push('That pickup time has just gone. Please choose another.')
      }
      if (other) parts.push('Storekit couldn’t take the order quite as it is.')
      setNotice({ text: parts.join(' '), link: other ? { href: r.url, label: 'Carry on to Storekit and check it there' } : undefined })
    } catch (err) {
      console.warn('Storekit cart:', err)
      setNotice({ text: 'We couldn’t reach Storekit just now. Please try again in a moment.', link: { href: c.orders, label: 'Or order on Storekit directly' } })
    }
    setSending(false)
  }

  const goLabel = sending
    ? 'Opening checkout…'
    : short > 0
      ? `Add ${money(short)} more · minimum ${money(minimum)}`
      : !asapOnly && !timed
        ? 'Choose a pickup time'
        : `Continue to payment · ${money(subtotal)}`

  const relDay = (k: string) => (k === now.key ? 'today' : k === addDays(now.key, 1) ? 'tomorrow' : `on ${DAY_NAMES[parseKey(k).weekday]}`)
  const dayLabel = (k: string) => (k === now.key ? 'Today' : k === addDays(now.key, 1) ? 'Tmrw' : DAY_SHORT[parseKey(k).weekday])
  const slotText = (s: SkSlot) => {
    if (s.time === 'ASAP') return { short: 'ASAP', long: 'As soon as it’s ready' }
    const [a, b] = s.label.split(/[–-]/)
    return { short: fmtTime(minsOf(a ?? s.time)), long: b ? `${fmtTime(minsOf(a))} to ${fmtTime(minsOf(b))}` : fmtTime(minsOf(s.time)) }
  }
  const daySlots = slots && slots.day === day ? slots.list : null
  const chosen = time && daySlots?.find((s) => s.time === time)

  return (
    <div className={`order page ${c.ground}`} ref={top}>
      <p className="sr-only" role="status" aria-live="polite">
        {said}
      </p>

      <section className="book-hero order-hero">
        <div className="wrap book-hero__inner">
          <div>
            <p className="label">{c.venue} · Click &amp; collect</p>
            <h1 className="display d-xl">Order for pickup</h1>
            <p className="lede">{c.lede}</p>
          </div>
          <aside className="walkin order-how" aria-label="How it works">
            <p className="label">How it works</p>
            <ol>
              <li>Choose from today’s menu.</li>
              <li>{asapOnly ? 'Collect it as soon as it’s ready.' : 'Pick a time to collect.'}</li>
              <li>Pay on Storekit, who run our online orders.</li>
            </ol>
          </aside>
        </div>
      </section>

      {!checkout && accepting && categories.length > 1 && <CategoryBar categories={categories} />}

      <div className="wrap book__grid order__grid">
        <div className="book__main order__main">
          {sentBefore && lines.length > 0 && !checkout && (
            <div className="order-note" role="status">
              <p>This order went to Storekit’s checkout earlier. If you finished there, it’s on its way.</p>
              <button type="button" className="linkish" onClick={startAgain}>
                Start a new order
              </button>
            </div>
          )}

          {!checkout && notice && <NoticeLine n={notice} />}

          {!live || (!menu && !failed) ? (
            <Waiting c={c} />
          ) : failed || !menu ? (
            <Unreachable c={c} onRetry={() => setAttempt((n) => n + 1)} />
          ) : !accepting ? (
            <Closed c={c} hours={ful?.hoursToday ?? []} next={ful && !ful.preorders && ful.opensNext ? `${fmtTime(minsOf(ful.opensNext.time))} ${relDay(ful.opensNext.day)}` : undefined} />
          ) : !checkout ? (
            <>
              <article className="arch g-paper order-paper">
                <AMono />
                <h2 className="print order-paper__title" tabIndex={-1} ref={focus.ref}>
                  Today’s menu
                </h2>
                <p className="order-paper__served">Collect from {c.pickupFrom}</p>
                <span className="menu-arch__rule" aria-hidden="true" />
                <div className="ocats">
                  {categories.map((k) => {
                    // a section Storekit only serves at certain times, as it has them
                    const served = k.items[0] ? servedNow(hours, k.items[0].category, now.weekday, now.mins) : null
                    const off = !!served && !served.open
                    return (
                      <section key={k.slug} id={`c-${k.slug}`} className={`ocat ${off ? 'is-off' : ''}`} aria-labelledby={`c-${k.slug}-h`}>
                        <h3 id={`c-${k.slug}-h`} className="ocat__title" tabIndex={-1}>
                          {k.title}
                        </h3>
                        {served && <p className="ocat__served">{off ? (served.today ? `Served ${served.today} today, so not just now` : 'Not served today') : `Served ${served.today} today`}</p>}
                        <ul className={`oitems ${k.items.some((it) => photoOf(photos, it)) ? 'oitems--pics' : ''}`}>
                          {k.items.map((it) => (
                            <li key={it.id ?? it.key}>
                              <ItemRow it={it} photo={photoOf(photos, it)} n={it.id ? (inBasket.get(it.id) ?? 0) : 0} orders={c.orders} onOpen={openItem} off={off} />
                            </li>
                          ))}
                        </ul>
                      </section>
                    )
                  })}
                </div>
                <footer className="menu-arch__foot order-paper__foot">
                  <p>
                    Allergies or dietary needs?{' '}
                    {c.phone && c.tel ? (
                      <>
                        Call us on{' '}
                        <a className="text-link" href={`tel:${c.tel}`}>
                          {c.phone}
                        </a>{' '}
                        before you order and we’ll talk you through the menu.
                      </>
                    ) : c.email ? (
                      <>
                        Email us at{' '}
                        <a className="text-link" href={`mailto:${c.email}`}>
                          {c.email}
                        </a>{' '}
                        before you order and we’ll talk you through the menu.
                      </>
                    ) : (
                      'Please ask us before you order and we’ll talk you through the menu.'
                    )}
                  </p>
                  <div className="actions">
                    <Link to={c.menuHref} className="link">
                      The full menus
                    </Link>
                    <Link to={c.bookHref} className="link">
                      Book a table instead
                    </Link>
                  </div>
                </footer>
              </article>

              {lines.length > 0 && (
                <div className="book__go order-go">
                  <button type="button" className="btn btn--block" onClick={() => toStage('checkout')}>
                    Your order · {plural(count, 'item')} · {money(subtotal)}
                  </button>
                </div>
              )}
            </>
          ) : (
            <form onSubmit={submit} noValidate className="order-checkout">
              <button type="button" className="linkish book-back" onClick={() => toStage('menu')}>
                ← Add something else
              </button>

              <section className="book-step" aria-labelledby="order-yours">
                <h2 id="order-yours" className="book-step__legend" tabIndex={-1} ref={focus.ref}>
                  <span className="enq__n">01</span> Your order
                </h2>
                <Lines lines={lines} onQty={setQty} />
                <p className="olines__total">
                  <span>Subtotal</span> <strong>{money(subtotal)}</strong>
                </p>
                {short > 0 && (
                  <p className="enq__nudge">
                    The minimum for collection is {money(minimum)}. Add {money(short)} more to carry on.
                  </p>
                )}
              </section>

              {asapOnly ? (
                <section className="book-step" aria-labelledby="order-when">
                  <h2 id="order-when" className="book-step__legend">
                    <span className="enq__n">02</span> When?
                  </h2>
                  <p className="order-asap">
                    <strong>As soon as it’s ready</strong>
                    <span>Today, from {c.pickupFrom}</span>
                  </p>
                </section>
              ) : (
                <>
                  <fieldset className="book-step">
                    <legend className="book-step__legend">
                      <span className="enq__n">02</span> Which day?
                    </legend>
                    {days === null && !slotsFailed ? (
                      <p className="book-step__date" role="status">
                        Finding pickup times…
                      </p>
                    ) : days && days.length ? (
                      <div className="days" ref={strip} role="radiogroup" onKeyDown={arrowKeys} aria-label="Pickup day">
                        {days.map((d) => {
                          const p = parseKey(d.day)
                          return (
                            <button key={d.day} type="button" role="radio" aria-checked={d.day === day} className="day" onClick={() => {
                                if (d.day === day) return
                                setDay(d.day)
                                setTime(null)
                              }} aria-label={`${formatKey(d.day)}, ${plural(d.count, 'pickup time')}`}>
                              <span className="day__dow">{dayLabel(d.day)}</span>
                              <span className="day__num">{p.d}</span>
                              <span className="day__mon">{monthShort(d.day)}</span>
                              <span className="day__till">{plural(d.count, 'time')}</span>
                            </button>
                          )
                        })}
                      </div>
                    ) : (
                      <p className="enq__nudge">
                        {slotsFailed ? (
                          <>
                            We couldn’t get the pickup times just now.{' '}
                            <button type="button" className="linkish" onClick={() => setRefresh((n) => n + 1)}>
                              Try again
                            </button>
                          </>
                        ) : (
                          <>
                            There are no pickup times left in the next few days.{' '}
                            <a className="text-link" href={c.orders} target="_blank" rel="noreferrer">
                              See Storekit
                            </a>
                          </>
                        )}
                      </p>
                    )}
                  </fieldset>

                  <fieldset className="book-step" disabled={!day}>
                    <legend className="book-step__legend">
                      <span className="enq__n">03</span> What time?
                    </legend>
                    {day && <p className="book-step__date">{formatKey(day)}</p>}
                    {day && daySlots === null && !timesFailed ? (
                      <p className="small muted" role="status">
                        Finding times…
                      </p>
                    ) : daySlots && daySlots.length ? (
                      <div className="slots" role="radiogroup" onKeyDown={arrowKeys} aria-label="Pickup time">
                        {daySlots.map((s) => {
                          const t = slotText(s)
                          return (
                            <button key={s.time} type="button" role="radio" aria-checked={time === s.time} className="slot" onClick={() => setTime(s.time)} aria-label={t.long}>
                              {t.short}
                            </button>
                          )
                        })}
                      </div>
                    ) : day && daySlots ? (
                      <p className="enq__nudge">No times left on this day. Pick another.</p>
                    ) : day && timesFailed ? (
                      <p className="enq__nudge">
                        We couldn’t get the times for this day just now.{' '}
                        <button type="button" className="linkish" onClick={() => setRefresh((n) => n + 1)}>
                          Try again
                        </button>
                      </p>
                    ) : null}
                  </fieldset>
                </>
              )}

              {notice && <NoticeLine n={notice} />}

              <div className="book__go">
                <button type="submit" className="btn btn--block" disabled={!ready} aria-describedby="order-pay-note">
                  {goLabel}
                </button>
                <p id="order-pay-note" className="small muted order-go__note">
                  You’ll pay on Storekit’s secure checkout. Nothing is charged until you finish there.
                </p>
              </div>
            </form>
          )}

        </div>

        <aside className="book__aside order__aside" aria-label="Your order">
          <div className="ticket arch g-paper order-ticket">
            <AMono />
            <p className="label ticket__title">Your order</p>
            {!live || !restored ? (
              <p className="order-ticket__empty">—</p>
            ) : !lines.length ? (
              <p className="order-ticket__empty">Nothing yet. Choose something from the menu.</p>
            ) : checkout ? (
              <dl className="ticket__rows">
                <div>
                  <dt>Items</dt>
                  <dd>{count}</dd>
                </div>
                <div>
                  <dt>Subtotal</dt>
                  <dd>{money(subtotal)}</dd>
                </div>
                <div>
                  <dt>Collect</dt>
                  <dd>{asapOnly ? 'Today · when ready' : day && chosen ? `${dayLabel(day)} ${parseKey(day).d} ${monthShort(day)} · ${slotText(chosen).short}` : '—'}</dd>
                </div>
              </dl>
            ) : (
              <>
                <Lines lines={lines} onQty={setQty} compact />
                <dl className="ticket__rows">
                  <div>
                    <dt>Subtotal</dt>
                    <dd>{money(subtotal)}</dd>
                  </div>
                </dl>
                {short > 0 && <p className="small muted order-ticket__min">Minimum for collection {money(minimum)}</p>}
                <button type="button" className="btn btn--block" onClick={() => toStage('checkout')} disabled={!accepting}>
                  {asapOnly ? 'Check your order' : 'Choose a pickup time'}
                </button>
              </>
            )}
            <p className="ticket__where">
              Collect from {c.pickupFrom}
              <br />
              {c.nearby}
            </p>
          </div>
        </aside>
      </div>

      <ItemSheet
        item={open}
        photo={open ? photoOf(photos, open) : undefined}
        orders={c.orders}
        load={(it) => loadDetail(sk, details.current, it)}
        onClose={closeItem}
        onAdd={add}
        basket={lines.reduce((n, l) => n + l.qty, 0)}
        onStorekit={toStorekit}
      />
    </div>
  )
}

async function loadDetail(sk: ReturnType<typeof storekit>, cache: Map<string, SkDetail>, it: SkItem) {
  const k = it.id ?? it.key
  const hit = cache.get(k)
  if (hit) return hit
  const d = await sk.detail(it)
  cache.set(k, d)
  return d
}

function NoticeLine({ n }: { n: Notice }) {
  return (
    <p className="enq__nudge order-notice" role="alert">
      {n.text}{' '}
      {n.link && (
        <a className="text-link" href={n.link.href}>
          {n.link.label}
        </a>
      )}
    </p>
  )
}

/** The categories, as tabs that jump down the page and follow it as you scroll. */
function CategoryBar({ categories }: { categories: SkCategory[] }) {
  const [active, setActive] = useState(categories[0]?.slug)
  const bar = useRef<HTMLElement>(null)

  useEffect(() => {
    let raf = 0
    const on = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        let cur = categories[0]?.slug
        for (const k of categories) {
          const el = document.getElementById(`c-${k.slug}`)
          if (el && el.getBoundingClientRect().top < 200) cur = k.slug
        }
        setActive(cur)
      })
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => {
      window.removeEventListener('scroll', on)
      cancelAnimationFrame(raf)
    }
  }, [categories])

  // the current tab stays in view when the bar scrolls sideways
  useEffect(() => {
    const el = bar.current
    const on = el?.querySelector<HTMLElement>('.is-active')
    if (el && on && el.scrollWidth > el.clientWidth) el.scrollTo({ left: on.offsetLeft - 24, behavior: smooth() })
  }, [active])

  return (
    <div className="menu-bar order-bar">
      <div className="wrap menu-bar__inner">
        <LayoutGroup id="order-tabs">
          <nav className="menu-tabs order-tabs" aria-label="Menu sections" ref={bar}>
            {categories.map((k) => (
              <a
                key={k.slug}
                href={`#c-${k.slug}`}
                className={`menu-tab sign ${k.slug === active ? 'is-active' : ''}`}
                aria-current={k.slug === active ? 'location' : undefined}
                onClick={(e) => {
                  e.preventDefault()
                  const el = document.getElementById(`c-${k.slug}`)
                  if (!el) return
                  el.scrollIntoView({ behavior: smooth(), block: 'start' })
                  el.querySelector<HTMLElement>('h3')?.focus({ preventScroll: true })
                }}
              >
                {k.title}
                {k.slug === active && <motion.span layoutId="order-tab-line" className="menu-tab__line" transition={{ type: 'spring', stiffness: 420, damping: 38 }} />}
              </a>
            ))}
          </nav>
        </LayoutGroup>
      </div>
    </div>
  )
}

/** A dish's photo, in an arch. Fades in once it has loaded; gone if it can't be.
    (Keyed by photo, so a different one starts afresh.) */
function Pic({ id, w, h, className, eager }: { id: string; w: number; h: number; className: string; eager?: boolean }) {
  const [state, setState] = useState<'loading' | 'in' | 'gone'>('loading')
  if (state === 'gone') return null
  const { src, srcSet } = photoSrc(id, w, h)
  return (
    <span className={`opic arch ${className}`} data-state={state} aria-hidden="true">
      <img src={src} srcSet={srcSet} width={w} height={h} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" onLoad={() => setState('in')} onError={() => setState('gone')} />
    </span>
  )
}

function ItemRow({ it, photo, n, onOpen, off }: { it: SkItem; photo?: string; n: number; orders: string; onOpen: (it: SkItem, el: HTMLElement) => void; off?: boolean }) {
  const body = (
    <>
      <span className="oitem__name">{it.name}</span>
      <span className="oitem__price">{it.priceText}</span>
      {it.description && <span className="oitem__desc">{it.description}</span>}
      {photo && <Pic key={photo} id={photo} w={88} h={108} className="oitem__pic" />}
    </>
  )
  return (
    <button type="button" className={`oitem ${n ? 'is-in' : ''}`} disabled={!it.available || off} aria-haspopup="dialog" onClick={(e) => onOpen(it, e.currentTarget)}>
      {body}
      {!it.available && <span className="oitem__note">Sold out today</span>}
      {n > 0 && <span className="sr-only">, {n} in your order</span>}
      <span className="oitem__add" aria-hidden="true">
        {n > 0 ? n : '+'}
      </span>
    </button>
  )
}

function Lines({ lines, onQty, compact }: { lines: Line[]; onQty: (key: string, qty: number) => void; compact?: boolean }) {
  const list = useRef<HTMLUListElement>(null)
  // removing a line takes its buttons away: keep the keyboard on the line that takes its place
  const less = (l: Line, i: number) => {
    const items = list.current ? [...list.current.children] : []
    const next = l.qty === 1 ? (items[i + 1] ?? items[i - 1]) : undefined
    onQty(l.key, l.qty - 1)
    if (next) requestAnimationFrame(() => next.querySelector<HTMLButtonElement>('.oqty__btn')?.focus())
  }
  return (
    <ul className={`olines ${compact ? 'olines--compact' : ''}`} ref={list}>
      {lines.map((l, i) => (
        <li key={l.key} className="oline">
          <div className="oline__main">
            <p className="oline__name">{l.name}</p>
            {l.options.length > 0 && <p className="oline__opts">{l.options.map((o) => o.name).join(', ')}</p>}
          </div>
          <div className="oqty" role="group" aria-label={`${l.name}, quantity`}>
            <button type="button" className="oqty__btn" onClick={() => less(l, i)} aria-label={l.qty === 1 ? `Remove ${l.name}` : `One fewer ${l.name}`}>
              {l.qty === 1 ? '×' : '−'}
            </button>
            <span className="oqty__n">{l.qty}</span>
            <button type="button" className="oqty__btn" onClick={() => onQty(l.key, l.qty + 1)} aria-label={`One more ${l.name}`} disabled={l.qty >= MAX_QTY}>
              +
            </button>
          </div>
          <p className="oline__price">{money(l.unit * l.qty)}</p>
        </li>
      ))}
    </ul>
  )
}

/** A dish and its choices, in a sheet over the page. */
function ItemSheet({
  item,
  photo,
  orders,
  load,
  onClose,
  onAdd,
  basket,
  onStorekit,
}: {
  item: SkItem | null
  photo?: string
  orders: string
  load: (it: SkItem) => Promise<SkDetail>
  onClose: () => void
  onAdd: (d: SkDetail, options: Choice[], unit: Pence, qty: number) => void
  /** how many things are in the order so far */
  basket: number
  /** carry on at Storekit, with the order so far, for a dish only Storekit's page can add */
  onStorekit: () => void
}) {
  const [going, setGoing] = useState(false)
  // back from Storekit with the browser's back button: the button works again
  useEffect(() => {
    const on = (e: PageTransitionEvent) => e.persisted && setGoing(false)
    window.addEventListener('pageshow', on)
    return () => window.removeEventListener('pageshow', on)
  }, [])
  const ref = useRef<HTMLDialogElement>(null)
  const [d, setD] = useState<SkDetail | null>(null)
  const [err, setErr] = useState(false)
  const [picked, setPicked] = useState<Record<number, string[]>>({})
  const [qty, setQty] = useState(1)
  const [missing, setMissing] = useState<number[]>([])

  useEffect(() => {
    const dl = ref.current
    if (!dl) return
    if (item && !dl.open) {
      dl.showModal()
      document.documentElement.classList.add('has-sheet')
    }
    if (!item && dl.open) dl.close()
  }, [item])

  useEffect(() => {
    if (!item) return
    let on = true
    setGoing(false)
    setD(null)
    setErr(false)
    setQty(1)
    setMissing([])
    setPicked({})
    load(item)
      .then((x) => {
        if (!on) return
        setD(x)
        // a required choice with only one option is already made
        const pre: Record<number, string[]> = {}
        x.groups.forEach((g, gi) => {
          const open = g.options.filter((o) => o.available)
          if (g.required && open.length === 1) pre[gi] = [open[0].id]
        })
        setPicked(pre)
      })
      .catch((e) => {
        console.warn('Storekit item:', e)
        if (on) setErr(true)
      })
    return () => {
      on = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item])

  // never leave the page locked behind a sheet that has gone
  useEffect(() => () => document.documentElement.classList.remove('has-sheet'), [])

  const close = () => ref.current?.close()

  if (!item) return <dialog ref={ref} className="osheet g-paper" aria-label="Dish" onClose={() => document.documentElement.classList.remove('has-sheet')} />

  const unit = d ? unitPrice(d.price, d.groups, picked) : item.price
  const fromPrice = /^from\b/i.test(item.priceText)

  const toggle = (gi: number, g: SkGroup, id: string, on: boolean) => {
    setPicked((p) => {
      const cur = p[gi] ?? []
      let next: string[]
      if (g.required && g.max === 1) next = [id]
      else if (!on) next = cur.filter((x) => x !== id)
      else if (g.max === 1) next = [id]
      else next = cur.length < g.max ? [...cur, id] : cur
      return { ...p, [gi]: next }
    })
    setMissing((m) => m.filter((x) => x !== gi))
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!d || d.onPageOnly) return
    const short = d.groups.flatMap((g, gi) => ((picked[gi]?.length ?? 0) < g.min ? [gi] : []))
    if (short.length) {
      setMissing(short)
      ref.current?.querySelector<HTMLElement>(`#og-${short[0]}`)?.scrollIntoView({ behavior: smooth(), block: 'center' })
      ref.current?.querySelector<HTMLInputElement>(`#og-${short[0]} input:not(:disabled)`)?.focus({ preventScroll: true })
      return
    }
    const options = d.groups.flatMap((g, gi) => (picked[gi] ?? []).flatMap((id) => g.options.filter((o) => o.id === id).map((o) => ({ id: o.id, name: o.name, cost: o.cost }))))
    onAdd(d, options, unit, qty)
    close()
  }

  return (
    <dialog
      ref={ref}
      className="osheet g-paper"
      aria-labelledby="osheet-title"
      onClose={() => {
        document.documentElement.classList.remove('has-sheet')
        onClose()
      }}
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <form className="osheet__inner" onSubmit={submit} noValidate>
        <header className="osheet__head">
          {photo && <Pic key={photo} id={photo} w={152} h={188} className="osheet__pic" eager />}
          <div className="osheet__text">
            <h2 id="osheet-title" className="print osheet__title">
              {item.name}
            </h2>
            <p className="osheet__price">{item.priceText}</p>
            {item.description && <p className="osheet__desc">{item.description}</p>}
          </div>
          <button type="button" className="osheet__close" onClick={close} aria-label="Close">
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
              <path d="M2 2l12 12M14 2L2 14" stroke="currentColor" strokeWidth="1.6" />
            </svg>
          </button>
        </header>

        <div className="osheet__body">
          {!d && !err && (
            <p className="small muted" role="status">
              Getting the choices…
            </p>
          )}
          {err && (
            <p className="enq__nudge">
              We couldn’t load the choices for this one.{' '}
              <a className="text-link" href={orders} target="_blank" rel="noreferrer">
                Order it on Storekit
              </a>
            </p>
          )}
          {d?.onPageOnly && (
            <p className="enq__nudge">
              Storekit adds this dish on its own page.
              {basket > 0 ? ' We’ll take your order there, so you can add it, choose a time and pay.' : ' Add it there, then choose a time and pay.'}
            </p>
          )}
          {d &&
            !d.onPageOnly &&
            d.groups.map((g, gi) => {
              const single = g.required && g.max === 1
              const mine = picked[gi] ?? []
              const full = !single && g.max > 1 && mine.length >= g.max
              const bad = missing.includes(gi)
              return (
                <fieldset key={gi} id={`og-${gi}`} className={`ogroup ${bad ? 'is-missing' : ''}`} aria-describedby={bad ? `og-${gi}-err` : undefined}>
                  <legend className="ogroup__legend">
                    <span className="ogroup__name">{g.name}</span>
                    <span className="ogroup__rule">{ruleFor(g)}</span>
                  </legend>
                  {bad && (
                    <p id={`og-${gi}-err`} className="field__error">
                      Please choose {g.min === 1 ? 'one' : g.min}.
                    </p>
                  )}
                  <div className="ogroup__opts">
                    {g.options.map((o) => {
                      const on = mine.includes(o.id)
                      // on a "from" price, the size chosen is the price itself
                      const cost = o.cost ? (fromPrice && g.required ? money(o.cost) : `+${money(o.cost)}`) : ''
                      return (
                        <label key={o.id} className={`oopt ${on ? 'is-on' : ''} ${!o.available ? 'is-out' : ''}`}>
                          <input
                            type={single ? 'radio' : 'checkbox'}
                            name={`og-${gi}`}
                            checked={on}
                            disabled={!o.available || (!on && full)}
                            onChange={(e) => toggle(gi, g, o.id, e.currentTarget.checked)}
                            aria-invalid={bad || undefined}
                          />
                          <span className="oopt__name">
                            {o.name}
                            {!o.available && <span className="oopt__out"> · sold out</span>}
                          </span>
                          <span className="oopt__cost">{cost}</span>
                        </label>
                      )
                    })}
                  </div>
                </fieldset>
              )
            })}
        </div>

        {d?.onPageOnly ? (
          <footer className="osheet__foot">
            <button
              type="button"
              className="btn osheet__add"
              disabled={going}
              onClick={() => {
                setGoing(true)
                onStorekit()
              }}
            >
              {going ? 'Opening Storekit…' : basket > 0 ? 'Add it on Storekit, with your order' : 'Add it on Storekit'}
            </button>
          </footer>
        ) : (
          <footer className="osheet__foot">
            <div className="oqty oqty--lg" role="group" aria-label="How many">
              <button type="button" className="oqty__btn" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} aria-label="One fewer">
                −
              </button>
              <span className="oqty__n" aria-live="polite">
                {qty}
              </span>
              <button type="button" className="oqty__btn" onClick={() => setQty((q) => Math.min(MAX_QTY, q + 1))} disabled={qty >= MAX_QTY} aria-label="One more">
                +
              </button>
            </div>
            <button type="submit" className="btn osheet__add" disabled={!d || d.onPageOnly || !d.available}>
              Add {qty > 1 ? `${qty} ` : ''}to order{unit > 0 ? ` · ${money(unit * qty)}` : ''}
            </button>
          </footer>
        )}
      </form>
    </dialog>
  )
}

/** Before the page is running: what this is, and a way to order without JavaScript. */
function Waiting({ c }: { c: OrderConfig }) {
  return (
    <div className="book-step order-wait">
      <p className="book-step__legend" role="status">
        Getting today’s menu…
      </p>
      <noscript>
        <p>
          Ordering here needs JavaScript.{' '}
          <a className="text-link" href={c.orders}>
            Order on Storekit
          </a>{' '}
          instead.
        </p>
      </noscript>
    </div>
  )
}

function Unreachable({ c, onRetry }: { c: OrderConfig; onRetry: () => void }) {
  return (
    <div className="book-step order-wait">
      <h2 className="book-step__legend">We can’t reach the ordering system just now</h2>
      <p>Try again in a moment, or order on Storekit directly. It’s the same menu.</p>
      <div className="actions">
        <button type="button" className="btn" onClick={onRetry}>
          Try again
        </button>
        {c.orders && (
          <a className="link" href={c.orders} target="_blank" rel="noreferrer">
            Order on Storekit
          </a>
        )}
      </div>
    </div>
  )
}

function Closed({ c, hours, next }: { c: OrderConfig; hours: string[]; next?: string }) {
  return (
    <div className="book-step order-wait">
      <h2 className="book-step__legend">Online orders are closed right now</h2>
      <p>
        {next ? (
          `Orders for collection open again at ${next}. Have a look at the menu in the meantime.`
        ) : (
          <>{hours.length ? `Today we’re taking orders ${hours.join(', ').replace(/–/g, ' to ')}. ` : ''}Do come in, or have a look at the menu for next time.</>
        )}
      </p>
      <div className="actions">
        <Link className="btn" to={c.menuHref}>
          The menus
        </Link>
        <Link className="link" to={c.bookHref}>
          Book a table
        </Link>
      </div>
    </div>
  )
}
