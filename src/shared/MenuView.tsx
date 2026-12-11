import { AnimatePresence, LayoutGroup, m as motion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { AMono, Pinned } from './Marks'
import type { PhotoName } from './media'
import { DIET_KEY, type Diet, type FeastMenu, type Menu, type MenuItem, type MenuSection } from './menu'
import { jumpTo, smooth } from './a11y'

type Filter = 'v' | 'vg' | 'gf'

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'v', label: 'Vegetarian' },
  { id: 'vg', label: 'Vegan' },
  { id: 'gf', label: 'Gluten free' },
]

const MATCH: Record<Filter, Diet[]> = {
  v: ['v', 'vg', 'v*'],
  vg: ['vg'],
  gf: ['gf', 'gf*'],
}

export interface Pin {
  name: PhotoName
  caption: string
}

export interface MenuViewProps {
  venue: string
  menus: Menu[]
  active: Menu
  /** link to a menu tab, e.g. /menu/brunch/ */
  tabHref: (id: string) => string
  /** the page ground: a g-* class */
  ground: string
  served: Record<string, string>
  pins: Record<string, [Pin, Pin]>
  serviceNote: string
  dietKey: string
  bookHref: (id: string) => string
  hireHref: string
  /** set when the venue prints feasting menus as cards rather than lists */
  feasts?: { tab: string; menus: FeastMenu[]; note: ReactNode }
}

function matches(item: MenuItem, filters: Filter[]) {
  if (!filters.length) return true
  return filters.every((f) => item.diet?.some((d) => MATCH[f].includes(d)))
}

function DietTag({ diet }: { diet?: Diet[] }) {
  if (!diet?.length) return null
  return (
    <span className="diet">
      {' ('}
      {diet.map((d, i) => (
        <span key={d}>
          {i > 0 && ', '}
          <abbr title={DIET_KEY[d]}>{d}</abbr>
        </span>
      ))}
      {')'}
    </span>
  )
}

export function MenuView({ venue, menus, active, tabHref, ground, served, pins, serviceNote, dietKey, bookHref, hireHref, feasts }: MenuViewProps) {
  const [filters, setFilters] = useState<Filter[]>([])
  const panel = useRef<HTMLElement>(null)
  const first = useRef(true)

  // switching menus from far down the page brings the new one to the top
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    const el = panel.current
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY - 140
    if (window.scrollY > top) window.scrollTo({ top, behavior: smooth() })
  }, [active.id])

  const toggleFilter = (f: Filter) => setFilters((fs) => (fs.includes(f) ? fs.filter((x) => x !== f) : [...fs, f]))
  // "Clear" goes away with the filters: the keyboard moves to the first filter
  const clearFilters = () => {
    setFilters([])
    requestAnimationFrame(() => document.querySelector<HTMLButtonElement>('.filter')?.focus())
  }
  const isFeasts = !!feasts && active.id === feasts.tab

  const visible = useMemo(() => {
    if (isFeasts) return null
    const sections = active.sections
      .map((s) => ({ ...s, items: active.food ? s.items.filter((i) => matches(i, filters)) : s.items }))
      .filter((s) => s.items.length)
    const total = active.sections.reduce((n, s) => n + s.items.length, 0)
    const shown = sections.reduce((n, s) => n + s.items.length, 0)
    return { sections, total, shown }
  }, [active, filters, isFeasts])

  const pin = pins[active.id]

  return (
    <div className={`menu-page page ${ground}`}>
      <h1 className="sr-only">
        {active.title}
        {/menu/i.test(active.title) ? '' : ' menu'} at {venue}
      </h1>

      <div className="menu-bar">
        <div className="wrap menu-bar__inner">
          <LayoutGroup id="menu-tabs">
            <nav className="menu-tabs" aria-label="Menus">
              {menus.map((m) => (
                <Link
                  key={m.id}
                  to={tabHref(m.id)}
                  replace
                  state={{ keepScroll: true }}
                  aria-current={m.id === active.id ? 'page' : undefined}
                  className={`menu-tab sign ${m.id === active.id ? 'is-active' : ''}`}
                >
                  {m.tab}
                  {m.id === active.id && <motion.span layoutId="menu-tab-line" className="menu-tab__line" transition={{ type: 'spring', stiffness: 420, damping: 38 }} />}
                </Link>
              ))}
            </nav>
          </LayoutGroup>
          {active.food && (
            <div className="filters" role="group" aria-label="Dietary filters">
              {FILTERS.map((f) => (
                <button key={f.id} type="button" className="filter" aria-pressed={filters.includes(f.id)} onClick={() => toggleFilter(f.id)}>
                  <span className="filter__box" aria-hidden="true" />
                  {f.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="menu-stage">
        <AnimatePresence mode="wait" initial={false}>
          <motion.aside key={`l-${active.id}`} className="menu-pins menu-pins--l" aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {pin && <Pinned name={pin[0].name} caption={pin[0].caption} r={-5} sizes="220px" />}
          </motion.aside>
        </AnimatePresence>

        <section id="menu-panel" ref={panel} aria-label={`${active.title} menu`} className="menu-main">
          {/* the menu shows at once; switching tabs fades between them */}
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={active.id} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
              {isFeasts && feasts ? (
                <div className="feasts">
                  <div className="feasts__head">
                    <h2 className="print feasts__title">{active.title}</h2>
                    {served[active.id] && <p>{served[active.id]}</p>}
                    {filters.length > 0 && (
                      <p className="menu-count" role="status">
                        Dishes that don’t match are faded.{' '}
                        <button type="button" className="linkish" onClick={clearFilters}>
                          Clear
                        </button>
                      </p>
                    )}
                  </div>
                  <div className="feasts__cards">
                    {feasts.menus.map((f) => (
                      <FeastCard key={f.id} f={f} filters={filters} />
                    ))}
                  </div>
                  <div className="feasts__foot">
                    {feasts.note}
                    <p className="small feasts__note">{serviceNote}</p>
                  </div>
                </div>
              ) : (
                <article className={`arch menu-arch g-paper ${active.food ? '' : 'menu-arch--drinks'}`}>
                  <AMono />
                  <h2 className="print menu-arch__title">{active.title}</h2>
                  {served[active.id] && <p className="menu-arch__served">{served[active.id]}</p>}
                  {visible && active.food && filters.length > 0 && (
                    <p className="menu-count" role="status">
                      Showing {visible.shown} of {visible.total} · {filters.map((f) => FILTERS.find((x) => x.id === f)!.label.toLowerCase()).join(', ')}
                      {filters.includes('gf') ? ', including gluten-free options (gf*)' : ''}{' '}
                      <button type="button" className="linkish" onClick={clearFilters}>
                        Clear
                      </button>
                    </p>
                  )}
                  <span className="menu-arch__rule" aria-hidden="true" />

                  {!active.food && (
                    <nav className="menu-jump" aria-label={`${active.title} sections`}>
                      {active.sections
                        .filter((s) => s.title)
                        .map((s) => (
                          <a
                            key={s.id}
                            href={`#${s.id}`}
                            className="sign"
                            onClick={(e) => {
                              e.preventDefault()
                              jumpTo(s.id)
                            }}
                          >
                            {s.title}
                          </a>
                        ))}
                    </nav>
                  )}

                  {visible && visible.sections.length ? (
                    active.food ? (
                      <div className="msecs">
                        {visible.sections.map((s) => (
                          <Section key={s.id} s={s.title === active.title ? { ...s, title: undefined } : s} />
                        ))}
                      </div>
                    ) : (
                      <div className="menu-cols">
                        {balance(visible.sections).map((col, ci) => (
                          <div key={ci} className="menu-col">
                            {col.map(({ s, i }) => (
                              <Section key={s.id} order={i} s={s} />
                            ))}
                          </div>
                        ))}
                      </div>
                    )
                  ) : (
                    <div className="menu-empty">
                      <p>Nothing on this menu matches every filter you’ve chosen.</p>
                      <button type="button" className="linkish" onClick={clearFilters}>
                        Clear the filters
                      </button>
                    </div>
                  )}

                  <footer className="menu-arch__foot">
                    {serviceNote && <p>{serviceNote}</p>}
                    <p className="menu-arch__key">{dietKey}</p>
                    <div className="actions">
                      <Link to={bookHref(active.id)} className="btn btn--ink">
                        Book a table
                      </Link>
                      <Link to={hireHref} className="link">
                        Private hire
                      </Link>
                    </div>
                  </footer>
                </article>
              )}
            </motion.div>
          </AnimatePresence>
        </section>

        <AnimatePresence mode="wait" initial={false}>
          <motion.aside key={`r-${active.id}`} className="menu-pins menu-pins--r" aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {pin && <Pinned name={pin[1].name} caption={pin[1].caption} r={4} sizes="220px" />}
          </motion.aside>
        </AnimatePresence>
      </div>
    </div>
  )
}

function price(i: MenuItem) {
  if (i.price) return i.price
  return (i.prices ?? []).filter((p) => p.price).map((p) => (p.label ? `${p.label} – ${p.price}` : p.price)).join(' | ')
}

/* Whole sections go to whichever column is shorter, so no section splits; a section
   without a heading of its own (bottled beers after draught) stays under the one before. */
function balance(sections: MenuSection[]) {
  const cols: { s: MenuSection; i: number }[][] = [[], []]
  const h = [0, 0]
  let last = 0
  sections.forEach((s, i) => {
    const w = 3 + s.items.reduce((n, it) => n + (it.desc ? 2 : 1) + (it.extras ? 0.6 : 0), 0)
    const c = !s.title && i > 0 ? last : h[0] <= h[1] ? 0 : 1
    last = c
    cols[c].push({ s, i })
    h[c] += w
  })
  return cols
}

function Section({ s, order }: { s: MenuSection; order?: number }) {
  const cols = s.columns
  return (
    <section className="msec" id={s.id} style={order !== undefined ? { order } : undefined} aria-labelledby={s.title || s.note ? `${s.id}-h` : undefined}>
      {(s.title || s.note || cols) && (
        <div className="msec__head">
          {s.title && (
            <h3 id={`${s.id}-h`} className="msec__title">
              {s.title}
            </h3>
          )}
          {s.note && (
            <p id={s.title ? undefined : `${s.id}-h`} className="msec__note">
              {s.note}
            </p>
          )}
          {cols && (
            <p className="msec__cols" aria-hidden="true">
              {cols.map((c) => (
                <span key={c}>{c}</span>
              ))}
            </p>
          )}
        </div>
      )}
      <ul className="mitems">
        <AnimatePresence initial={false}>
          {s.items.map((i) => (
            <motion.li key={i.id} layout="position" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="mitem">
              {cols && i.prices ? (
                <div className="mitem__row">
                  <div className="mitem__main">
                    <p className="mitem__name">{i.name}</p>
                    {i.note && <p className="mitem__note">{i.note}</p>}
                    {i.desc && <p className={`mitem__desc ${i.descItalic ? 'is-italic' : ''}`}>{i.desc}</p>}
                  </div>
                  <p className="mitem__cols">
                    {i.prices.map((p, k) => (
                      <span key={k}>
                        {p.price && <span className="sr-only">{cols[k]} </span>}
                        {p.price || ''}
                      </span>
                    ))}
                  </p>
                </div>
              ) : (
                <>
                  <p className="mitem__name">
                    <strong>{i.name}</strong>
                    {/* with no description, the dietary marks sit beside the name */}
                    {!i.desc && <DietTag diet={i.diet} />} <span className="mitem__price">{price(i)}</span>
                  </p>
                  {i.note && <p className="mitem__note">{i.note}</p>}
                  {i.desc && (
                    <p className={`mitem__desc ${i.descItalic ? 'is-italic' : ''}`}>
                      {i.desc}
                      <DietTag diet={i.diet} />
                    </p>
                  )}
                  {i.extras && <p className="mitem__extras">{i.extras.join(' | ')}</p>}
                </>
              )}
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {s.footer && (
        <div className="msec__footer">
          {s.footer.map((f) => (
            <p key={f}>{f}</p>
          ))}
        </div>
      )}
    </section>
  )
}

/* Feasting menus printed in an arch on a coloured ground. */
export function FeastCard({ f, filters = [] }: { f: FeastMenu; filters?: Filter[] }) {
  const groups: [string, MenuItem[]][] = [
    ['To start', f.starters],
    ['To follow', f.mains],
    ...(f.dessert ? ([['To finish', f.dessert]] as [string, MenuItem[]][]) : []),
  ]
  return (
    <article className="feast arch g-paper" aria-labelledby={`${f.id}-title`}>
      <AMono />
      {f.kicker && <p className="feast__kicker">{f.kicker}</p>}
      <h3 id={`${f.id}-title`} className="feast__title print">
        {f.title}
        <span className="feast__price">{f.price}</span>
      </h3>
      {groups.map(([label, items], gi) => (
        <div key={label} className="feast__group">
          <p className="sr-only">{label}</p>
          <ul>
            {items.map((i) => (
              <li key={i.id} className={matches(i, filters) ? '' : 'is-faded'}>
                <strong>{i.name}</strong>
                <span>
                  {i.desc}
                  <DietTag diet={i.diet} />
                </span>
              </li>
            ))}
          </ul>
          {gi === 1 && (
            <p className="feast__sides">
              <em>{f.sidesLead}</em>
              <span>{f.sides.join(' | ')}</span>
            </p>
          )}
        </div>
      ))}
    </article>
  )
}
