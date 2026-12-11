import { AnimatePresence, m as motion } from 'framer-motion'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { WalkMap } from '../components/WalkMap'
import { Logo } from '../../shared/Logo'
import { AMono, Pinned } from '../../shared/Marks'
import { Photo } from '../../shared/Photo'
import { HOURS_ROWS, openStatus } from '../data/hours'
import { BOARD_SLOTS, coverSizes, WINDOW_SLOTS, type PhotoName } from '../../shared/media'
import { findItem, itemPrice, menuPathOf } from '../data/menu'
import { DINNER_DAYS_TEXT, DINNER_FROM, DINNER_TIMES, FEAST_COUNT, FEAST_PRICES, FEAST_SEASON, FIRST_TABLE_NOTE, LARGE, LATE_CLOSE, LUNCH_FROM, MARKET, MARKET_DAYS, OPEN_FROM, SMALL, USUALLY, hireDays, seats } from '../data/facts'
import { hireMailto, site } from '../data/site'
import { numberWord, weekday } from '../../shared/content'
import { useLive } from '../../shared/clock'
import { Events } from '../../shared/Events'
import { CONTENT } from '../data/content'
import { useMode, type Mode } from '../lib/mode'
import { HERO } from '../data/hero'
import { spot } from '../data/spots'
import { useFlicker } from '../../shared/a11y'

const ease = [0.22, 1, 0.36, 1] as const

export function Home() {
  const { mode } = useMode()
  return (
    <div className="home">
      <Hero />
      <Board />
      <Wall />
      <FeastHire />
      <Events events={CONTENT.events} ground={mode === 'evening' ? 'g-night' : 'g-cream'} intro="Nights out, menus and parties at Archie’s Herne Hill." more={{ to: '/whats-on/', label: 'Everything that’s on' }} />
      <FindUs />
    </div>
  )
}

/* ---- the photograph, and the sign across it ------------------------- */

function Hero() {
  const { mode, now } = useMode()
  const h = HERO[mode]
  const live = useLive()
  // the prerendered page gives the hours; the visitor's browser says whether it's open now
  const status = live ? openStatus(now) : USUALLY
  // the time of day the visitor arrived at, once the page knows it, and whether they've switched since
  const arrived = useRef<Mode | null>(null)
  const switched = useRef(false)
  if (live && arrived.current === null) arrived.current = mode
  if (arrived.current !== null && mode !== arrived.current) switched.current = true
  return (
    <section className="hero" aria-labelledby="hero-title">
      {/* both photographs are in the page; the time of day (set before the
          page paints) shows one, so evening visitors never see a swap. The
          page head fetches that one straight away, and the other one, out of
          sight, isn't fetched until the switch asks for it */}
      <div className="hero__media">
        {(['day', 'evening'] as Mode[]).map((m) => (
          <div key={m} className={`hero__layer hero__layer--${m}`}>
            <Photo name={HERO[m].photo} shape="none" eager={false} priority fill position={HERO[m].position} />
          </div>
        ))}
      </div>
      <div className="hero__shade" aria-hidden="true" />
      <div className="hero__bottom">
        <motion.div className="hero__row" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.5, ease }}>
          <p className="hero__status" role="status">
            <span className={`dot ${status.open ? 'is-open' : ''}`} aria-hidden="true" />
            <span>
              {status.label}
              {/^(until|at|from) /.test(status.detail) ? ' ' : ' · '}
              {status.detail}
              <AnimatePresence mode="wait" initial={false}>
                {status.open && (
                  // fades on a switch of day and evening; on arrival it is just there, as
                  // part of the line it sits in, so the first screen counts as drawn sooner
                  <motion.span key={mode} className="hero__line" initial={switched.current ? { opacity: 0 } : false} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
                    {' · '}
                    {h.line}
                  </motion.span>
                )}
              </AnimatePresence>
            </span>
          </p>
          <p className="hero__where sign">
            {site.address.line1} · Herne Hill {site.address.postcode.split(' ')[0]}
          </p>
        </motion.div>
        <h1 id="hero-title" className="hero__mark">
          <span className="sr-only">Archie’s Herne Hill: all-day Latin American dining</span>
          <motion.span className="hero__mark-in" initial={{ y: '104%' }} animate={{ y: '0%' }} transition={{ duration: 1.3, delay: 0.15, ease }}>
            <Logo className="hero__logo" title="" />
          </motion.span>
        </h1>
      </div>
    </section>
  )
}

/* ---- the price board ------------------------------------------------- */

interface Row {
  id: string
  name: string
  /** for dishes priced by size, the one to show */
  size?: string
  photo?: PhotoName
  caption?: string
}

/** the price as printed on the menu, so the board always matches it */
function rowPrice(r: Row) {
  const item = findItem(r.id)
  if (!item) return null
  if (r.size) return item.prices?.find((p) => p.label === r.size)?.price ?? itemPrice(item)
  return itemPrice(item)
}

/** a pinned print's photo, caption and crop, from its spot */
const pin = (key: string, caption?: string) => {
  const s = spot(key, caption)
  return { name: s.name!, caption: s.caption, position: s.position }
}

// each board's photo, and its dishes' photos, are editable spots (data/spots.ts)
const big = (key: string) => {
  const s = spot(key)
  return { photo: s.name!, caption: s.caption }
}
const row = (key: string) => {
  const s = spot(key)
  return s.name ? { photo: s.name, caption: s.caption } : {}
}

const BOARD: Record<Mode, { label: string; photo: PhotoName; caption: string; rows: Row[]; book: string; bookLabel: string; menu: string; menuLabel: string; note: string }> = {
  evening: {
    label: `Tonight · from ${DINNER_FROM}`,
    ...big('home_board_evening'),
    rows: [
      { id: 'choclitos', name: 'Choclitos', ...row('home_board_evening_choclitos') },
      { id: 'pork-belly-tacos', name: 'Pork belly tacos', ...row('home_board_evening_pork_belly_tacos') },
      { id: 'tuna-ceviche', name: 'Tuna ceviche', ...row('home_board_evening_tuna_ceviche') },
      { id: 'pollo-a-la-brasa', name: 'Pollo a la brasa', ...row('home_board_evening_pollo_a_la_brasa') },
      { id: 'grilled-picanha', name: 'Picanha, 600g', size: '600g', ...row('home_board_evening_grilled_picanha') },
      { id: 'picante', name: 'Picante', ...row('home_board_evening_picante') },
    ],
    book: '/book/?service=dinner',
    bookLabel: 'Book dinner',
    menu: '/menu/dinner/',
    menuLabel: 'Dinner menu',
    note: `Dinner ${DINNER_DAYS_TEXT}, ${DINNER_TIMES}. Open until ${LATE_CLOSE}.`,
  },
  day: {
    label: `Brunch · from ${OPEN_FROM}${FIRST_TABLE_NOTE ? `, ${FIRST_TABLE_NOTE}` : ''}`,
    ...big('home_board_day'),
    rows: [
      { id: 'huevos-rancheros', name: 'Huevos rancheros', ...row('home_board_day_huevos_rancheros') },
      { id: 'breakfast-burrito', name: 'Breakfast burrito', ...row('home_board_day_breakfast_burrito') },
      { id: 'avocado-toast', name: 'Avocado toast', ...row('home_board_day_avocado_toast') },
      { id: 'breakfast-bun', name: 'Archie’s breakfast bun', ...row('home_board_day_breakfast_bun') },
      { id: 'bloody-mary', name: 'Bloody Maria', ...row('home_board_day_bloody_mary') },
      { id: 'flat-white', name: 'Flat white', ...row('home_board_day_flat_white') },
    ],
    book: '/book/?service=brunch',
    bookLabel: 'Book brunch',
    menu: '/menu/brunch/',
    menuLabel: 'Brunch menu',
    note: `Lunch from ${LUNCH_FROM} · dinner ${DINNER_DAYS_TEXT}, ${DINNER_TIMES}`,
  },
}

function Board() {
  const { mode } = useMode()
  const b = BOARD[mode]
  const [hover, setHover] = useState<Row | null>(null)
  const shown = hover?.photo ? { photo: hover.photo, caption: hover.caption ?? '' } : { photo: b.photo, caption: b.caption }
  return (
    <section className="board g-board" aria-labelledby="board-title">
      <div className="board__photo">
        <AnimatePresence initial={false}>
          <motion.div key={shown.photo} className="board__layer" data-for={mode} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
            <Photo name={shown.photo} shape="none" sizes={coverSizes(shown.photo, BOARD_SLOTS)} />
            <p className="board__caption hand">{shown.caption}</p>
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="board__panel">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={mode} className="board__inner" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
            <h2 id="board-title" className="label board__label">
              {b.label}
            </h2>
            <ul className="board__rows" onMouseLeave={() => setHover(null)}>
              {b.rows.map((r, i) => {
                const item = findItem(r.id)
                const price = rowPrice(r)
                // a dish taken off the menu drops off the board
                if (!item || price === null) return null
                return (
                  <motion.li key={r.id} initial={{ opacity: 0, x: 18 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: '0px 0px -10% 0px' }} transition={{ duration: 0.7, delay: i * 0.06, ease }}>
                    <Link to={menuPathOf(r.id, b.menu)} className={`board__row ${hover?.id === r.id ? 'is-on' : ''}`} onMouseEnter={() => setHover(r)} onFocus={() => setHover(r)} onBlur={() => setHover(null)}>
                      <span className="board__name display">{r.name}</span>
                      <span className="board__price">{price}</span>
                      {item?.desc && <span className="board__desc">{item.desc}</span>}
                    </Link>
                  </motion.li>
                )
              })}
            </ul>
            <p className="board__note">{b.note}</p>
            <div className="actions">
              <Link to={b.book} className="btn">
                {b.bookLabel}
              </Link>
              <Link to={b.menu} className="link">
                {b.menuLabel}
              </Link>
              {site.orders && (
                <Link to="/order/" className="link">
                  Order online
                </Link>
              )}
              <Link to="/menu/drinks/" className="link board__drinks">
                Drinks
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  )
}

/* ---- the room: photographs on the plaster ---------------------------- */

function Wall() {
  const { mode } = useMode()
  const wall = useRef<HTMLDivElement>(null)
  const flicker = useFlicker()
  return (
    <section className="wall g-wall" aria-labelledby="wall-title" id="the-room">
      <div className="wall__inner">
        <div className="wall__text">
          <p className="label">{site.address.line1} · Herne Hill</p>
          <h2 id="wall-title" className="display d-l">
            All-day Latin American dining and cocktails
          </h2>
          <p className="lede">Two floors on Railton Road: the open kitchen and bar under the arched roof downstairs, and the private dining room upstairs, looking over Brockwell Park.</p>
          <p className="wall__walkin">
            <strong>Walk-ins welcome</strong> in the lounge and at the outside tables. Booking is recommended at weekends. Dogs and families welcome.
          </p>
          <div className="actions">
            <Link to="/book/" className="btn">
              Book a table
            </Link>
            <Link to="/menu/" className="link">
              The menus
            </Link>
          </div>
        </div>

        <div className="wall__board" ref={wall}>
          <Pinned wall={wall} {...pin('home_wall_1')} r={-4} x="14%" y="0%" w="37%" z={2} />
          <Pinned wall={wall} {...pin('home_wall_2')} r={4} x="55%" y="3%" w="30%" z={3} delay={0.08} />
          <Pinned wall={wall} {...pin('home_wall_3')} r={-6} x="73%" y="49%" w="26%" z={5} ar="1 / 1.05" delay={0.16} />
          <Pinned wall={wall} {...pin('home_wall_4')} r={2.5} x="37%" y="55%" w="33%" z={4} ar="4 / 4" delay={0.24} />
          <Pinned wall={wall} {...pin('home_wall_5')} r={-2} x="1%" y="60%" w="33%" z={3} ar="16 / 10" delay={0.3} />
          <motion.figure
            className="clipping"
            initial={{ opacity: 0, rotate: 9, y: -20 }}
            whileInView={{ opacity: 1, rotate: 5, y: 0 }}
            viewport={{ once: true }}
            transition={{ type: 'spring', stiffness: 110, damping: 15, delay: 0.36 }}
          >
            {/* from the content: a real review, quoted word for word */}
            <blockquote>
              <p>“{site.press.quote}”</p>
            </blockquote>
            <figcaption>
              {site.press.source}
              {site.press.context && `, ${site.press.context}`}
            </figcaption>
          </motion.figure>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={mode}
              className="neon wall__neon"
              aria-hidden="true"
              initial={{ opacity: 0 }}
              whileInView={flicker.on}
              exit={{ opacity: 0 }}
              viewport={{ once: false, margin: '-20% 0px' }}
              transition={flicker.transition}
            >
              {mode === 'evening' ? 'cocktails' : 'all day'}
            </motion.span>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}

/* ---- feasting and private hire, in the arch ------------------------- */

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

const WINDOWS = [
  { photo: SMALL.photo, title: SMALL.name.replace(/^The /, ''), meta: `${cap(seats(SMALL))} · ${hireDays(SMALL.id)}`, to: '/private-hire/', scrollTo: SMALL.id },
  { photo: spot('home_arch_feasting').name!, title: 'Feasting menus', meta: `${FEAST_PRICES}, for private hire`, to: '/menu/feasting/', tall: true },
  { photo: LARGE.photo, title: 'The whole building', meta: `${cap(seats(LARGE))}, with DJ and sound system`, to: '/private-hire/', scrollTo: LARGE.id },
]

function FeastHire() {
  return (
    <section className="feasthire g-feast" aria-labelledby="feasthire-title">
      <motion.div className="arch feasthire__arch g-paper" initial={{ y: 80, opacity: 0.6 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true, margin: '0px 0px -5% 0px' }} transition={{ duration: 1.1, ease }}>
        <AMono />
        <p className="label feasthire__kicker">For parties upstairs, or the whole building</p>
        <h2 id="feasthire-title" className="print feasthire__title">
          Feasting &amp; private hire
        </h2>
        <p className="feasthire__intro">
          {numberWord(FEAST_COUNT)} {FEAST_SEASON} feasting menus, brought to the middle of the table, for private hire: the dining room upstairs for up to {SMALL.limits.seated}, or the whole building for {seats(LARGE).replace(' or ', ' and ')}.
        </p>
        <div className="windows">
          {WINDOWS.map((w, i) => (
            <motion.div key={w.title} className={`window ${w.tall ? 'window--tall' : ''}`} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '0px 0px -8% 0px' }} transition={{ duration: 0.9, delay: 0.15 + i * 0.1, ease }}>
              <Link to={w.to} state={w.scrollTo ? { scrollTo: w.scrollTo } : undefined} className="window__link">
                <div className="window__frame arch">
                  <Photo name={w.photo} shape="none" sizes={coverSizes(w.photo, WINDOW_SLOTS)} />
                </div>
                <span className="window__title">{w.title}</span>
                <span className="window__meta">{w.meta}</span>
              </Link>
            </motion.div>
          ))}
        </div>
        <div className="actions feasthire__actions">
          <Link to="/private-hire/" state={{ scrollTo: 'enquire' }} className="btn btn--ink">
            Plan a party
          </Link>
          <Link to="/menu/feasting/" className="link">
            Both feasting menus
          </Link>
        </div>
        <p className="feasthire__email">
          Every enquiry goes to {site.hireContact}:{' '}
          <a className="text-link" href={hireMailto}>
            {site.hireEmail}
          </a>
        </p>
      </motion.div>
    </section>
  )
}

/* ---- find us ------------------------------------------------------- */

function FindUs() {
  const { now } = useMode()
  const live = useLive()
  // the prerendered page doesn't know what day the visitor reads it
  const marketToday = live && now.weekday === weekday(MARKET.day)
  const rows: [string, string][] = [
    ['Herne Hill station', 'a minute’s walk'],
    ['Brockwell Park', 'across the road'],
    [MARKET.name, marketToday ? `on today, ${MARKET.hours}` : `${MARKET_DAYS}, ${MARKET.hours}`],
  ]
  return (
    <section className="findus g-cream" id="find-us" aria-labelledby="find-title">
      <div className="wrap findus__grid">
        <div className="findus__text">
          <p className="label">Find us</p>
          <h2 id="find-title" className="display d-l">
            {site.address.twoLines[0]}
          </h2>
          <p className="findus__addr">{site.address.twoLines[1]}</p>
          <ul className="findus__rows">
            {rows.map(([k, v]) => (
              <li key={k}>
                <span>{k}</span>
                <span className={k === MARKET.name && marketToday ? 'is-today' : ''}>{v}</span>
              </li>
            ))}
          </ul>
          <p className="label findus__hours-label">Opening hours</p>
          <ul className="findus__rows findus__rows--hours">
            {HOURS_ROWS.map((r) => (
              <li key={r.short}>
                <span>{r.days}</span>
                <span>{r.hours}</span>
              </li>
            ))}
          </ul>
          <p className="small muted">
            Brunch from {OPEN_FROM}
            {FIRST_TABLE_NOTE ? ` (${FIRST_TABLE_NOTE})` : ''}, lunch from {LUNCH_FROM}, dinner {DINNER_DAYS_TEXT} {DINNER_TIMES}.
          </p>
          <div className="actions">
            <a className="btn btn--ink" href={site.maps} target="_blank" rel="noreferrer">
              Directions
            </a>
            <a className="link" href={`mailto:${site.email}`}>
              {site.email}
            </a>
          </div>
        </div>
        <div className="findus__map">
          <div className="arch findus__arch g-paper">
            <AMono />
            <p className="label findus__dome">A minute from the station</p>
            <WalkMap sunday={marketToday} />
          </div>
          <Pinned {...pin('home_findus')} r={5} className="findus__pin" ar="4 / 5" sizes="(max-width: 900px) 40vw, 220px" />
        </div>
      </div>
    </section>
  )
}
