import { m as motion } from 'framer-motion'
import { useRef } from 'react'
import { SEATS as AW_SEATS } from '../archway/data/facts'
import { ROOM as AW_ROOM } from '../archway/data/hire'
import { WEEKDAY_OPEN as AW_WEEKDAY_OPEN } from '../archway/data/hours'
import { CONTENT as AW_CONTENT } from '../archway/data/content'
import { hireMailto as awHireMailto, site as aw } from '../archway/data/site'
import { DINNER_DAYS_TEXT as HH_DINNER_DAYS, FEAST_PRICES as HH_FEAST_PRICES, LARGE as HH_LARGE, SMALL as HH_SMALL, seats as hhSeats } from '../herne-hill/data/facts'
import { CONTENT as HH_CONTENT } from '../herne-hill/data/content'
import { hireMailto as hhHireMailto, site as hh } from '../herne-hill/data/site'
import { useLive, useNow } from '../shared/clock'
import { Logo } from '../shared/Logo'
import { Pinned } from '../shared/Marks'
import { coverScale, type PhotoName } from '../shared/media'
import { Events } from '../shared/Events'
import { Photo } from '../shared/Photo'
import { sitePath, type SiteId } from '../shared/sites'
import { Scottie, ScottieWoof, useKnock } from './Scottie'
import { VENUES } from './venues'
import { statusText } from '../shared/time'

const ease = [0.22, 1, 0.36, 1] as const

// both restaurants' events, each marked with where it is
const ALL_EVENTS = [...HH_CONTENT.events.map((e) => ({ ...e, id: `herne-hill:${e.id}` })), ...AW_CONTENT.events.map((e) => ({ ...e, id: `archway:${e.id}` }))]

export function Home() {
  return (
    <div className="home hub-home">
      <Front />
      <Choose />
      <Events
        events={ALL_EVENTS}
        ground="g-cream"
        intro="Supper clubs, pop-ups and parties at both restaurants."
        // each links to that restaurant's What's on page
        venueOf={(e) => (e.id.startsWith('archway:') ? { name: 'Archie’s Archway', href: sitePath('archway', 'whats-on/') } : { name: 'Archie’s Herne Hill', href: sitePath('herne-hill', 'whats-on/') })}
      />
      <Parties />
    </div>
  )
}

/* ---- one sign, then the way into either restaurant ------------------ */

// each arch's width at each screen size (in hub.css), widened for a photo cropped to fit it
function doorSizes(name: PhotoName) {
  const phone = Math.ceil(100 * coverScale(name, 3 / 4.2))
  const wide = coverScale(name, 3 / 4)
  return `(max-width: 700px) ${phone}px, (max-width: 1100px) ${Math.ceil(300 * wide)}px, ${Math.ceil(320 * wide)}px`
}

function Front() {
  const now = useNow()
  const live = useLive()
  const { up, knock } = useKnock()
  return (
    <section className="front g-cream" aria-labelledby="hub-title">
      <div className="wrap">
        <p className="front__kicker sign">Two restaurants in London</p>
        {/* tap the sign five times in a second (see Scottie.tsx) */}
        <div className="front__sign" onPointerDown={knock}>
          <h1 id="hub-title" className="front__mark">
            <span className="sr-only">Archie’s: two restaurants in London, in Herne Hill and Archway</span>
            {/* rises in with the first paint, in CSS, so it never waits for the page's scripts */}
            <span className="front__mark-in">
              <Logo className="front__logo" title="" />
            </span>
          </h1>
          <Scottie up={up} />
          <ScottieWoof up={up} />
        </div>
        <div className="front__doors" id="venues">
          {VENUES.map((v, i) => {
            const s = live ? v.status(now) : v.usually
            return (
              <article key={v.site} className={`door door--${v.site}`} aria-labelledby={`${v.site}-door`}>
                {/* the photograph opens the restaurant too; the name is the link screen readers and keyboards use */}
                <a className="door__window arch" href={sitePath(v.site)} tabIndex={-1} aria-hidden="true">
                  <Photo name={v.window} shape="none" eager priority={i === 0} small sizes={doorSizes(v.window)} />
                </a>
                <div className="door__text">
                  <p className="door__area sign">London {v.postcode}</p>
                  {/* the sign above already says Archie’s, so each door carries just its area */}
                  <h2 id={`${v.site}-door`} className="print door__name">
                    <a href={sitePath(v.site)}>
                      <span className="sr-only">Archie’s </span>
                      {v.area}
                    </a>
                  </h2>
                  <p className="door__line">{v.line}</p>
                  <p className="door__status">
                    <span className={`dot ${s.open ? 'is-open' : ''}`} aria-hidden="true" /> {statusText(s)}
                  </p>
                  <div className="door__actions">
                    <a className="btn btn--sm btn--ink" href={sitePath(v.site, 'book/')} aria-label={`Book a table at ${v.area}`}>
                      Book a table
                    </a>
                    <a className="link" href={sitePath(v.site, 'menu/')} aria-label={`Menus at ${v.area}`}>
                      Menus
                    </a>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/* ---- which one: the board ------------------------------------------- */

const CHOICES: [string, SiteId, string][] = [
  [`Dinner and cocktails, ${HH_DINNER_DAYS} evenings`, 'herne-hill', 'menu/dinner/'],
  [`Breakfast from ${AW_WEEKDAY_OPEN} on a weekday`, 'archway', ''],
  [`A feasting menu for a party, ${HH_FEAST_PRICES.replace(' and ', ' or ')}`, 'herne-hill', 'menu/feasting/'],
  ['A spritz with a late brunch', 'archway', 'menu/drinks/'],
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
          <p className="lede">Herne Hill stays open into the evening for dinner and cocktails, {HH_DINNER_DAYS}. Archway is a daytime room of all-day brunch, coffee and cocktails, with supper clubs and private parties after hours.</p>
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
