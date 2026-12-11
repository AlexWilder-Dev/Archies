import { AnimatePresence, m as motion, useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLive, useNow } from '../../shared/clock'
import { Logo } from '../../shared/Logo'
import { AMono, Pinned } from '../../shared/Marks'
import { BOARD_SLOTS, coverSizes, WINDOW_SLOTS, type PhotoName } from '../../shared/media'
import { Photo } from '../../shared/Photo'
import { statusText } from '../../shared/time'
import { arrowKeys } from '../../shared/a11y'
import { HangingPlant } from '../components/HangingPlant'
import { HillMap } from '../components/HillMap'
import { BREAKFAST_SERVED, LUNCH_SERVED, SEATS, USUALLY } from '../data/facts'
import { ROOM } from '../data/hire'
import { HOURS_NOTE, HOURS_ROWS, openStatus, partOfDay } from '../data/hours'
import { findItem, menuPathOf } from '../data/menu'
import { itemPrice } from '../../shared/menu'
import { Events } from '../../shared/Events'
import { CONTENT, VENUE } from '../data/content'
import { hireMailto, site } from '../data/site'
import { spot } from '../data/spots'

// the photos filling the first screen (an upright one for phones), from their spots
const HERO = spot('home_hero')
const HERO_PHONE = spot('home_hero_phone')

/** a pinned print's photo, caption and crop, from its spot */
const pin = (key: string, caption?: string) => {
  const s = spot(key, caption)
  return { name: s.name!, caption: s.caption, position: s.position }
}

const VENUE_AREA = VENUE.area

const ease = [0.22, 1, 0.36, 1] as const

export function Home() {
  return (
    <div className="home aw-home">
      <Hero />
      <Chalkboard />
      <Gallery />
      <AfterHours />
      <Events events={CONTENT.events} ground="g-chalk" intro="Supper clubs, pop-ups and parties on Highgate Hill." more={{ to: '/whats-on/', label: 'Everything that’s on' }} />
      <FindUs />
    </div>
  )
}

/* ---- the corner of Highgate Hill, and the sign across it ------------- */

function Hero() {
  const now = useNow()
  const live = useLive()
  const status = live ? openStatus(now) : USUALLY
  const [i, setI] = useState(0)
  // the words change by themselves, can be paused, and stay put for people
  // who've asked for less motion
  const reduce = useReducedMotion()
  const [paused, setPaused] = useState(false)
  const moving = live && !reduce && !paused
  useEffect(() => {
    if (!moving) return
    const id = window.setInterval(() => setI((n) => (n + 1) % site.doings.length), 2600)
    return () => window.clearInterval(id)
  }, [moving])
  return (
    <section className="hero aw-hero" aria-labelledby="hero-title">
      <div className="hero__media">
        <motion.div className="hero__layer" initial={{ scale: 1.05 }} animate={{ scale: 1 }} transition={{ duration: 2.6, ease }}>
          <Photo name={HERO.name!} tall={HERO_PHONE.name} shape="none" eager fill position={HERO.position} />
        </motion.div>
      </div>
      <div className="hero__shade" aria-hidden="true" />
      <div className="hero__bottom">
        <motion.div className="hero__row" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.5, ease }}>
          <div className="aw-hero__lines">
            <div className="aw-doing-row">
              <p className="aw-doing">
                <span className="sr-only">{site.doings.join(', ')}</span>
                <span aria-hidden="true">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span key={i} className="aw-doing__word" initial={{ y: '100%', opacity: 0 }} animate={{ y: '0%', opacity: 1 }} exit={{ y: '-100%', opacity: 0 }} transition={{ duration: 0.45, ease }}>
                      {site.doings[i]}
                    </motion.span>
                  </AnimatePresence>
                </span>
              </p>
              {live && !reduce && (
                <button type="button" className="aw-doing__pause" aria-pressed={paused} aria-label="Pause the changing words" onClick={() => setPaused((p) => !p)}>
                  <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" focusable="false">
                    {paused ? <path d="M3 1.5 L10.5 6 L3 10.5 Z" fill="currentColor" /> : <path d="M2.5 1.5 H5 V10.5 H2.5 Z M7 1.5 H9.5 V10.5 H7 Z" fill="currentColor" />}
                  </svg>
                </button>
              )}
            </div>
            <p className="hero__status" role="status">
              <span className={`dot ${status.open ? 'is-open' : ''}`} aria-hidden="true" />
              <span>{statusText(status)}</span>
            </p>
          </div>
          <p className="hero__where sign">
            {site.address.line1} · {VENUE_AREA} {site.address.postcode.split(' ')[0]}
          </p>
        </motion.div>
        <h1 id="hero-title" className="hero__mark">
          <span className="sr-only">Archie’s Archway: all-day brunch, coffee and cocktails on Highgate Hill</span>
          <motion.span className="hero__mark-in" initial={{ y: '104%' }} animate={{ y: '0%' }} transition={{ duration: 1.3, delay: 0.15, ease }}>
            <Logo className="hero__logo" title="" />
          </motion.span>
        </h1>
      </div>
    </section>
  )
}

/* ---- the chalkboard behind the counter ------------------------------- */

interface Row {
  id: string
  name: string
  photo?: PhotoName
  caption?: string
}

type Board = 'morning' | 'lunch' | 'coffee'

// each board's photo, and its dishes' photos, are editable spots (data/spots.ts)
const big = (key: string) => {
  const s = spot(key)
  return { photo: s.name!, caption: s.caption }
}
const row = (key: string) => {
  const s = spot(key)
  return s.name ? { photo: s.name, caption: s.caption } : {}
}

const BOARDS: Record<Board, { tab: string; title: string; note: string; photo: PhotoName; caption: string; menu: string; rows: Row[] }> = {
  morning: {
    tab: 'Morning',
    title: `all day brunch, ${BREAKFAST_SERVED}`,
    note: 'Breakfast buns, breakfast plates, sides and a kids’ menu on the full menu.',
    ...big('home_board_morning'),
    menu: '/menu/breakfast/',
    rows: [
      { id: 'turkish-eggs', name: 'turkish eggs', ...row('home_board_morning_turkish_eggs') },
      { id: 'huevos-rancheros', name: 'huevos rancheros', ...row('home_board_morning_huevos_rancheros') },
      { id: 'avocado-toast', name: 'avocado toast', ...row('home_board_morning_avocado_toast') },
      { id: 'french-toast', name: 'crumble french toast', ...row('home_board_morning_french_toast') },
      { id: 'champions', name: 'breakfast of champions', ...row('home_board_morning_champions') },
      { id: 'bloody-mary', name: 'bloody mary', ...row('home_board_morning_bloody_mary') },
    ],
  },
  lunch: {
    tab: 'Lunch',
    title: LUNCH_SERVED,
    note: 'Burritos, salads and sweets on the full lunch menu.',
    ...big('home_board_lunch'),
    menu: '/menu/lunch/',
    rows: [
      { id: 'smash-burger', name: 'cheese smash burger', ...row('home_board_lunch_smash_burger') },
      { id: 'steak-club', name: 'steak club sandwich', ...row('home_board_lunch_steak_club') },
      { id: 'vietnamese-salad', name: 'vietnamese salad', ...row('home_board_lunch_vietnamese_salad') },
      { id: 'halloumi-salad', name: 'hot honey halloumi', ...row('home_board_lunch_halloumi_salad') },
      { id: 'cheesecake', name: 'basque cheesecake', ...row('home_board_lunch_cheesecake') },
      { id: 'aperol-spritz', name: 'aperol spritz', ...row('home_board_lunch_aperol_spritz') },
    ],
  },
  coffee: {
    tab: 'Coffee',
    title: 'coffee, tea & juice',
    note: 'Iced coffees, Canton tea, smoothies and juices on the drinks menu.',
    ...big('home_board_coffee'),
    menu: '/menu/drinks/',
    rows: [
      { id: 'double-espresso', name: 'double espresso', ...row('home_board_coffee_double_espresso') },
      { id: 'latte', name: 'latte', ...row('home_board_coffee_latte') },
      { id: 'cappuccino', name: 'cappuccino', ...row('home_board_coffee_cappuccino') },
      { id: 'matcha-latte', name: 'matcha latte', ...row('home_board_coffee_matcha_latte') },
      { id: 'chai', name: 'chai | dirty chai', ...row('home_board_coffee_chai') },
      { id: 'clean-green', name: 'clean green juice', ...row('home_board_coffee_clean_green') },
    ],
  },
}

function Chalkboard() {
  const now = useNow()
  const live = useLive()
  const [board, setBoard] = useState<Board>('morning')
  // once the visitor's time is known, the board shows lunch after twelve, and turns
  // over at twelve while the page is open, unless they've picked a board themselves
  const picked = useRef(false)
  const part = live ? partOfDay(now) : null
  useEffect(() => {
    if (part && !picked.current) setBoard(part)
  }, [part])
  const [hover, setHover] = useState<Row | null>(null)
  const b = BOARDS[board]
  const shown = hover?.photo ? { photo: hover.photo, caption: hover.caption ?? '' } : { photo: b.photo, caption: b.caption }
  return (
    <section className="board aw-board g-chalk" aria-labelledby="board-title">
      <div className="board__photo">
        <AnimatePresence initial={false}>
          <motion.div key={shown.photo} className="board__layer" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
            <Photo name={shown.photo} shape="none" sizes={coverSizes(shown.photo, BOARD_SLOTS)} />
            <p className="board__caption hand">{shown.caption}</p>
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="board__panel">
        <div className="chalk">
          <h2 id="board-title" className="sr-only">
            On the chalkboard
          </h2>
          <div className="chalk__tabs" role="tablist" aria-label="Chalkboard" onKeyDown={arrowKeys}>
            {(Object.keys(BOARDS) as Board[]).map((k) => (
              <button
                key={k}
                type="button"
                role="tab"
                id={`chalk-tab-${k}`}
                aria-selected={k === board}
                aria-controls="chalk-panel"
                tabIndex={k === board ? 0 : -1}
                className={`chalk__tab sign ${k === board ? 'is-on' : ''}`}
                onClick={() => {
                  picked.current = true
                  setBoard(k)
                }}
              >
                {BOARDS[k].tab}
              </button>
            ))}
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={board} id="chalk-panel" role="tabpanel" aria-labelledby={`chalk-tab-${board}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
              <p className="chalk__title">{b.title}</p>
              <ul className="chalk__rows" onMouseLeave={() => setHover(null)}>
                {b.rows.map((r, i) => {
                  const item = findItem(r.id)
                  // prices come from the menu; a dish taken off it drops off the board
                  if (!item) return null
                  return (
                    <motion.li key={r.id} initial={{ opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: i * 0.05, ease }}>
                      <Link to={menuPathOf(r.id, b.menu)} className={`chalk__row ${hover?.id === r.id ? 'is-on' : ''}`} onMouseEnter={() => setHover(r)} onFocus={() => setHover(r)} onBlur={() => setHover(null)}>
                        <span className="chalk__name">{r.name}</span>
                        <span className="chalk__dots" aria-hidden="true" />
                        <span className="chalk__price">{itemPrice(item)}</span>
                        {item?.desc && <span className="chalk__desc">{item.desc}</span>}
                      </Link>
                    </motion.li>
                  )
                })}
              </ul>
              <p className="chalk__note">{b.note}</p>
            </motion.div>
          </AnimatePresence>
          <div className="actions">
            <Link to="/book/" className="btn">
              Book a table
            </Link>
            <Link to={b.menu} className="link">
              Full menu
            </Link>
            {site.orders && (
              <Link to="/order/" className="link">
                Order online
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---- the gallery wall, over the green dado --------------------------- */

function Gallery() {
  const wall = useRef<HTMLDivElement>(null)
  return (
    <section className="wall aw-wall g-plaster" aria-labelledby="wall-title" id="the-room">
      <HangingPlant className="aw-wall__plant aw-wall__plant--a" />
      <HangingPlant className="aw-wall__plant aw-wall__plant--b" delay={1.4} />
      <div className="wall__inner">
        <div className="wall__text">
          <p className="label">
            On the corner of {site.address.line1.replace(/^[\d–-]+\s*/, '')} and {site.corner}
          </p>
          <h2 id="wall-title" className="display d-l">
            All-day brunch, coffee and cocktails
          </h2>
          <p className="lede">Your friendly neighbourhood café and local hangout for all-day brunch, speciality coffee and good company.</p>
          <ul className="aw-doings">
            {site.doings.map((d, i) => (
              <motion.li key={d} initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 + i * 0.08, duration: 0.6, ease }}>
                {d}
              </motion.li>
            ))}
          </ul>
          <div className="actions">
            <Link to="/book/" className="btn">
              Book a table
            </Link>
            <Link to="/menu/" className="link">
              The menus
            </Link>
          </div>
        </div>

        <div className="wall__board aw-gallery" ref={wall}>
          <Pinned wall={wall} className="is-framed" {...pin('home_wall_1')} r={-1.5} x="4%" y="2%" w="58%" ar="3 / 2" z={2} sizes="(max-width: 900px) 90vw, 36vw" />
          <Pinned wall={wall} className="is-framed" {...pin('home_wall_2')} r={2} x="68%" y="0%" w="28%" z={3} delay={0.08} />
          <Pinned wall={wall} className="is-framed" {...pin('home_wall_3')} r={-2} x="2%" y="46%" w="30%" z={3} delay={0.16} />
          <Pinned wall={wall} className="is-framed" {...pin('home_wall_4')} r={1.5} x="36%" y="44%" w="36%" ar="4 / 3" z={4} delay={0.24} />
          <Pinned wall={wall} className="is-framed" {...pin('home_wall_5')} r={-2.5} x="74%" y="42%" w="24%" z={5} delay={0.3} />
        </div>
      </div>
    </section>
  )
}

/* ---- supper clubs and private hire, in the arch ---------------------- */

const WINDOWS = [
  { photo: spot('home_arch_clubs').name!, title: 'Supper clubs', meta: 'Levantine feasts, an Italian trattoria, MariArchie’s Latin American nights', to: '/private-hire/', scrollTo: 'supper-clubs' },
  { photo: spot('home_arch_hire').name!, title: 'Private hire', meta: `The whole restaurant, ${ROOM.availability}: ${SEATS}`, to: '/private-hire/', tall: true },
  { photo: spot('home_arch_bar').name!, title: 'The cocktail bar', meta: 'A separate bar, a commercial kitchen and a music system', to: '/private-hire/' },
]

function AfterHours() {
  return (
    <section className="feasthire aw-after g-yellow" aria-labelledby="after-title">
      <motion.div className="arch feasthire__arch g-paper" initial={{ y: 80, opacity: 0.6 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true, margin: '0px 0px -5% 0px' }} transition={{ duration: 1.1, ease }}>
        <AMono />
        <p className="label feasthire__kicker">After the café closes</p>
        <h2 id="after-title" className="print feasthire__title">
          Supper clubs &amp; private hire
        </h2>
        <p className="feasthire__intro">Evenings at Archie’s are for parties and supper clubs: weddings, birthdays, office Christmas dinners and get-togethers in the plant-filled room.</p>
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
  const rows: [string, string][] = [
    ['Archway station', 'a few minutes’ walk'],
    ['On the corner of', site.corner],
    ['Call', site.phone],
  ]
  return (
    <section className="findus g-green" id="find-us" aria-labelledby="find-title">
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
                {k === 'Call' ? (
                  <a href={`tel:${site.tel}`} className="text-link">
                    {v}
                  </a>
                ) : (
                  <span>{v}</span>
                )}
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
            {HOURS_NOTE ? `${HOURS_NOTE}. ` : ''}Breakfast and brunch {BREAKFAST_SERVED}, lunch {LUNCH_SERVED}.
          </p>
          <div className="actions">
            <a className="btn" href={site.maps} target="_blank" rel="noreferrer">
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
            <p className="label findus__dome">Up the hill from the station</p>
            <HillMap />
          </div>
          <Pinned {...pin('home_findus')} r={5} className="findus__pin is-framed" ar="4 / 5" sizes="(max-width: 900px) 40vw, 220px" />
        </div>
      </div>
    </section>
  )
}
