import { motion } from 'framer-motion'
import { useRef } from 'react'
import { HOURS_ROWS as AW_HOURS, openStatus as awStatus } from '../archway/data/hours'
import { SEATS as AW_SEATS, USUALLY as AW_USUALLY } from '../archway/data/facts'
import { ROOM as AW_ROOM } from '../archway/data/hire'
import { WEEKDAY_OPEN as AW_WEEKDAY_OPEN } from '../archway/data/hours'
import { CONTENT as AW_CONTENT } from '../archway/data/content'
import { hireMailto as awHireMailto, site as aw } from '../archway/data/site'
import { HOURS_ROWS as HH_HOURS, openStatus as hhStatus } from '../herne-hill/data/hours'
import { DINNER_DAYS_TEXT as HH_DINNER_DAYS, FEAST_PRICES as HH_FEAST_PRICES, LARGE as HH_LARGE, SMALL as HH_SMALL, USUALLY as HH_USUALLY, seats as hhSeats } from '../herne-hill/data/facts'
import { CONTENT as HH_CONTENT } from '../herne-hill/data/content'
import { hireMailto as hhHireMailto, site as hh } from '../herne-hill/data/site'
import { useLive, useNow } from '../shared/clock'
import { Logo } from '../shared/Logo'
import { AMono, Pinned } from '../shared/Marks'
import type { PhotoName } from '../shared/media'
import { Events } from '../shared/Events'
import { Photo } from '../shared/Photo'
import { sitePath, type SiteId } from '../shared/sites'
import { statusText, type LondonNow, type OpenStatus } from '../shared/time'

const ease = [0.22, 1, 0.36, 1] as const

// both restaurants' events, each marked with where it is
const ALL_EVENTS = [...HH_CONTENT.events.map((e) => ({ ...e, id: `herne-hill:${e.id}` })), ...AW_CONTENT.events.map((e) => ({ ...e, id: `archway:${e.id}` }))]

interface Venue {
  site: SiteId
  area: string
  postcode: string
  name: string
  line: string
  photo: PhotoName
  position: string
  window: PhotoName
  address: string
  nearby: string
  hours: readonly { days: string; hours: string }[]
  status: (now: LondonNow) => OpenStatus
  /** what the prerendered page says before the visitor's clock is known */
  usually: OpenStatus
  ground: string
  contact: string
}

const VENUES: Venue[] = [
  {
    site: 'herne-hill',
    area: 'Herne Hill',
    postcode: 'SE24',
    name: 'Archie’s Herne Hill',
    line: 'All-day Latin American dining and cocktails on Railton Road, overlooking Brockwell Park',
    photo: 'shopfront-railton-road',
    position: '50% 40%',
    window: 'arched-roof-dining-room',
    address: hh.address.oneLine,
    nearby: hh.nearby,
    hours: HH_HOURS,
    status: hhStatus,
    usually: HH_USUALLY,
    ground: 'g-feast',
    contact: hh.email,
  },
  {
    site: 'archway',
    area: 'Archway',
    postcode: 'N19',
    name: 'Archie’s Archway',
    line: 'Brunch, coffee and a plant shop on the corner of Highgate Hill',
    photo: 'aw-shopfront-yellow-columns',
    position: '50% 56%',
    window: 'aw-dining-room-hanging-plants',
    address: aw.address.oneLine,
    nearby: aw.nearby,
    hours: AW_HOURS,
    status: awStatus,
    usually: AW_USUALLY,
    ground: 'g-awgreen',
    contact: aw.phone,
  },
]

export function Home() {
  return (
    <div className="home hub-home">
      <Split />
      <Choose />
      <Venues />
      <Events
        events={ALL_EVENTS}
        ground="g-night"
        intro="Supper clubs, pop-ups and parties at both restaurants."
        venueOf={(e) => (e.id.startsWith('archway:') ? { name: 'Archie’s Archway', href: sitePath('archway') } : { name: 'Archie’s Herne Hill', href: sitePath('herne-hill') })}
      />
      <Parties />
    </div>
  )
}

/* ---- two shopfronts, one sign across them ----------------------------- */

function Split() {
  const now = useNow()
  const live = useLive()
  return (
    <section className="split" aria-labelledby="hub-title">
      <div className="split__halves">
        {VENUES.map((v, i) => {
          const s = live ? v.status(now) : v.usually
          return (
            <motion.a key={v.site} href={sitePath(v.site)} className={`split__half split__half--${v.site}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: i * 0.15 }}>
              <span className="split__photo">
                <Photo name={v.photo} shape="none" eager sizes="(max-width: 900px) 100vw, 50vw" position={v.position} />
              </span>
              <span className="split__shade" aria-hidden="true" />
              <span className="split__top">
                <span className="sign">
                  {v.area} · {v.postcode}
                </span>
                <span className="split__status">
                  <span className={`dot ${s.open ? 'is-open' : ''}`} aria-hidden="true" />
                  {statusText(s)}
                </span>
              </span>
              <span className="split__body">
                <span className="split__name display">{v.area}</span>
                <span className="split__line">{v.line}</span>
                <span className="split__go sign">Visit {v.name} →</span>
              </span>
            </motion.a>
          )
        })}
      </div>
      <h1 id="hub-title" className="split__mark">
        <span className="sr-only">Archie’s: two restaurants in London, in Herne Hill and Archway</span>
        <motion.span className="split__mark-in" initial={{ y: '104%' }} animate={{ y: '0%' }} transition={{ duration: 1.3, delay: 0.2, ease }}>
          <Logo className="split__logo" title="" />
        </motion.span>
      </h1>
    </section>
  )
}

/* ---- which one: the board ------------------------------------------- */

const CHOICES: [string, SiteId, string][] = [
  [`Dinner and cocktails, ${HH_DINNER_DAYS} evenings`, 'herne-hill', 'menu/dinner/'],
  [`Breakfast from ${AW_WEEKDAY_OPEN} on a weekday`, 'archway', ''],
  [`A feasting menu for a party, ${HH_FEAST_PRICES.replace(' and ', ' or ')}`, 'herne-hill', 'menu/feasting/'],
  ['A plant for the windowsill with your coffee', 'archway', ''],
  ['Sunday brunch by Brockwell Park', 'herne-hill', 'menu/brunch/'],
  ['Coffee and a laptop on a weekday', 'archway', 'menu/drinks/'],
  [`A party for ${HH_LARGE.limits.standing ?? HH_LARGE.limits.seated}, with a DJ`, 'herne-hill', 'private-hire/'],
  ['A supper club', 'archway', 'private-hire/'],
]

function Choose() {
  return (
    <section className="choose g-night" aria-labelledby="choose-title">
      <div className="wrap choose__inner">
        <div className="choose__head">
          <p className="label">Two Archie’s, two different days</p>
          <h2 id="choose-title" className="display d-l">
            Which one?
          </h2>
          <p className="lede">Herne Hill stays open into the evening for dinner and cocktails, {HH_DINNER_DAYS}. Archway is a daytime room of coffee, brunch and plants, with supper clubs after hours.</p>
        </div>
        <ul className="choose__rows">
          {CHOICES.map(([what, where, sub], i) => (
            <motion.li key={what} initial={{ opacity: 0, x: 18 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: '0px 0px -8% 0px' }} transition={{ duration: 0.7, delay: i * 0.05, ease }}>
              <a className={`choose__row choose__row--${where}`} href={sitePath(where, sub)}>
                <span className="choose__what display">{what}</span>
                <span className="choose__where sign">{where === 'herne-hill' ? 'Herne Hill' : 'Archway'} →</span>
              </a>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ---- both restaurants, each in its arch ---------------------------- */

function Venues() {
  const now = useNow()
  const live = useLive()
  return (
    <section className="venues g-cream" id="venues" aria-labelledby="venues-title">
      <div className="wrap">
        <div className="venues__head">
          <p className="label">Book, eat, find us</p>
          <h2 id="venues-title" className="display d-l">
            The restaurants
          </h2>
        </div>
        <div className="venues__grid">
          {VENUES.map((v, i) => {
            const s = live ? v.status(now) : v.usually
            return (
              <motion.article key={v.site} className={`venue ${v.ground}`} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '0px 0px -8% 0px' }} transition={{ duration: 0.9, delay: i * 0.12, ease }} aria-labelledby={`${v.site}-name`}>
                <div className="venue__arch arch g-paper">
                  <AMono />
                  <h3 id={`${v.site}-name`} className="print venue__name">
                    {v.name}
                  </h3>
                  <p className="venue__line">{v.line}</p>
                  <a className="venue__window arch" href={sitePath(v.site)} aria-label={`Visit ${v.name}`}>
                    <Photo name={v.window} shape="none" sizes="(max-width: 900px) 80vw, 420px" />
                  </a>
                  <p className="venue__status">
                    <span className={`dot ${s.open ? 'is-open' : ''}`} aria-hidden="true" /> {statusText(s)}
                  </p>
                  <ul className="venue__hours">
                    {v.hours.map((r) => (
                      <li key={r.days}>
                        <span>{r.days}</span>
                        <span>{r.hours}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="venue__where">
                    {v.address}
                    <br />
                    {v.nearby} · {v.contact}
                  </p>
                  <div className="actions venue__actions">
                    <a className="btn btn--ink" href={sitePath(v.site, 'book/')}>
                      Book a table
                    </a>
                    <a className="link" href={sitePath(v.site, 'menu/')}>
                      Menus
                    </a>
                    <a className="link" href={sitePath(v.site)}>
                      Visit
                    </a>
                  </div>
                </div>
              </motion.article>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/* ---- parties at both, pinned to the wall ---------------------------- */

const ROOMS: { name: PhotoName; caption: string; title: string; meta: string; site: SiteId; x: string; y: string; w: string; r: number; ar?: string }[] = [
  { name: HH_SMALL.photo, caption: 'Herne Hill, upstairs', title: HH_SMALL.name, meta: `Herne Hill · ${hhSeats(HH_SMALL)}`, site: 'herne-hill', x: '0%', y: '6%', w: '31%', r: -3 },
  { name: HH_LARGE.photo, caption: 'Herne Hill, the whole building', title: 'Exclusive hire', meta: `Herne Hill · ${hhSeats(HH_LARGE).replace(' or ', ', ')}`, site: 'herne-hill', x: '35%', y: '0%', w: '30%', r: 2.5 },
  { name: AW_ROOM.photo, caption: 'Archway, after hours', title: AW_ROOM.name.replace(/^the /, 'The '), meta: `Archway · ${AW_SEATS.replace(' or ', ', ')}`, site: 'archway', x: '68%', y: '10%', w: '32%', r: -2, ar: '4 / 3.6' },
]

function Parties() {
  const wall = useRef<HTMLDivElement>(null)
  return (
    <section className="parties g-wall" id="hire" aria-labelledby="parties-title">
      <div className="wrap parties__inner">
        <div className="parties__head">
          <p className="label">Private hire</p>
          <h2 id="parties-title" className="display d-l">
            Three rooms for a party
          </h2>
          <p className="lede">Birthdays, weddings, work dos and supper clubs, in Herne Hill or Archway.</p>
        </div>
        <div className="parties__wall" ref={wall}>
          {ROOMS.map((r, i) => (
            <Pinned key={r.name} wall={wall} name={r.name} caption={r.caption} r={r.r} x={r.x} y={r.y} w={r.w} ar={r.ar} z={i + 1} delay={i * 0.08} sizes="(max-width: 900px) 60vw, 30vw" />
          ))}
        </div>
        <ul className="parties__rows">
          {ROOMS.map((r) => (
            <li key={r.title}>
              <a href={sitePath(r.site, 'private-hire/')} className="parties__row">
                <span className="parties__title">{r.title}</span>
                <span className="parties__meta">{r.meta}</span>
              </a>
            </li>
          ))}
        </ul>
        <div className="parties__contacts">
          {hh.hireEmail === aw.hireEmail ? (
            <p>
              Every enquiry goes to {aw.hireContact}, at{' '}
              <a className="text-link" href={`mailto:${aw.hireEmail}`}>
                {aw.hireEmail}
              </a>
              : say which restaurant you’d like.
            </p>
          ) : (
            <>
              <p>
                Herne Hill: <a className="text-link" href={hhHireMailto}>{hh.hireEmail}</a>
              </p>
              <p>
                Archway: <a className="text-link" href={awHireMailto}>{aw.hireEmail}</a>
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  )
}
