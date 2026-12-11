import { m as motion, useReducedMotion } from 'framer-motion'
import { useRef } from 'react'
import { Enquiry } from '../../shared/Enquiry'
import { AMono, Pinned } from '../../shared/Marks'
import { Photo } from '../../shared/Photo'
import { HangingPlant } from '../components/HangingPlant'
import { SEATED, SEATS, STANDING } from '../data/facts'
import { ENQUIRY, FACTS, OCCASIONS, ROOM, ROOM_BLURB } from '../data/hire'
import { Events } from '../../shared/Events'
import { CONTENT } from '../data/content'
import { hireMailto, site } from '../data/site'
import { jumpTo } from '../../shared/a11y'
import { spot } from '../data/spots'

const ease = [0.22, 1, 0.36, 1] as const

/** a pinned print's photo, caption and crop, from its spot (data/spots.ts) */
const pin = (key: string, caption?: string) => {
  const s = spot(key, caption)
  return { name: s.name!, caption: s.caption, position: s.position }
}
const ROOM_PHOTO = spot('hire_room')
const CLUBS_PHOTO = spot('hire_clubs')

export function PrivateHire() {
  // the supper club photo is shown whole for anyone who has asked for less motion
  const still = useReducedMotion()
  const wall = useRef<HTMLDivElement>(null)
  const enquire = () => jumpTo('enquire')

  return (
    <div className="hire page">
      <section className="hire-hero aw-hire-hero g-plaster" aria-labelledby="hire-title">
        <HangingPlant className="aw-wall__plant aw-wall__plant--c" />
        <div className="hire-hero__inner">
          <motion.div className="hire-hero__text" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease }}>
            <p className="label">Private hire &amp; supper clubs</p>
            <h1 id="hire-title" className="display d-xl">
              The room is yours
            </h1>
            <p className="lede">{ROOM_BLURB}</p>
            <dl className="hire-facts">
              <div>
                <dt>Seated</dt>
                <dd>Up to {SEATED} for dinner</dd>
              </div>
              <div>
                <dt>Standing</dt>
                <dd>Up to {STANDING} for drinks</dd>
              </div>
            </dl>
            <div className="actions">
              <button type="button" className="btn" onClick={enquire}>
                Make an enquiry
              </button>
              <a className="link" href={hireMailto}>
                {site.hireEmail}
              </a>
            </div>
          </motion.div>

          <div className="hire-hero__wall aw-gallery" ref={wall}>
            <Pinned eager wall={wall} className="is-framed" {...pin('hire_wall_1')} r={-1.5} x="2%" y="4%" w="60%" ar="3 / 2" z={2} sizes="(max-width: 900px) 80vw, 34vw" />
            <Pinned wall={wall} className="is-framed" {...pin('hire_wall_2')} r={2.5} x="66%" y="0%" w="31%" z={3} delay={0.08} />
            <Pinned wall={wall} className="is-framed" {...pin('hire_wall_3')} r={-2} x="6%" y="56%" w="26%" z={4} delay={0.16} />
            <Pinned wall={wall} className="is-framed" {...pin('hire_wall_4')} r={1.5} x="40%" y="58%" w="50%" ar="3 / 2" z={5} delay={0.24} />
          </div>
        </div>
      </section>

      <section className="aw-room g-yellow" aria-labelledby="room-title">
        <motion.div className="arch aw-room__arch g-paper" initial={{ y: 60, opacity: 0.6 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true, margin: '0px 0px -5% 0px' }} transition={{ duration: 1, ease }}>
          <AMono />
          <p className="label">Exclusive hire · {ROOM.availability}</p>
          <h2 id="room-title" className="print aw-room__title">
            The whole restaurant
          </h2>
          <div className="aw-room__window arch">
            <Photo name={ROOM_PHOTO.name!} position={ROOM_PHOTO.position} shape="none" sizes="(max-width: 900px) 90vw, 560px" />
          </div>
          <dl className="space__specs aw-room__specs">
            {[['Guests', `Up to ${SEATS}`] as [string, string], ...FACTS].map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <p className="label aw-room__for">Perfect for</p>
          <ul className="aw-tags">
            {OCCASIONS.filter((o) => o !== 'Something else').map((o) => (
              <li key={o} className="aw-tag sign">
                {o}
              </li>
            ))}
          </ul>
          <button type="button" className="btn btn--ink" onClick={enquire}>
            Enquire about the room
          </button>
          <p className="small muted aw-room__note">The minimum spend for exclusive hire varies by the day of the week. {site.hireContact} will send pricing for your date.</p>
        </motion.div>
      </section>

      <section className="aw-clubs g-chalk" id="supper-clubs" aria-labelledby="clubs-title">
        <div className="wrap aw-clubs__inner">
          <div className="aw-clubs__text">
            <p className="label">Supper clubs</p>
            <h2 id="clubs-title" className="display d-l">
              Once the café closes
            </h2>
            <p className="lede">We’ve hosted Levantine feasts, an Italian trattoria supper club, MariArchie’s Latin American nights and a Chilean street-food pop-up. Dates go up on Instagram first.</p>
            <div className="actions">
              <a className="btn" href={site.instagram} target="_blank" rel="noreferrer">
                Follow {site.instagramHandle}
              </a>
              <button type="button" className="link" onClick={enquire}>
                Host your own
              </button>
            </div>
          </div>
          <motion.figure className="aw-clubs__photo arch" initial={{ clipPath: `inset(${still ? 0 : 12}% 0% 0% 0% round 999px 999px 0 0)` }} whileInView={{ clipPath: 'inset(0% 0% 0% 0% round 999px 999px 0 0)' }} viewport={{ once: true }} transition={{ duration: 1.2, ease }}>
            <Photo name={CLUBS_PHOTO.name!} position={CLUBS_PHOTO.position} shape="none" sizes="(max-width: 900px) 90vw, 40vw" />
          </motion.figure>
        </div>
      </section>

      <Events events={CONTENT.events} ground="g-chalk" id="dates" title="The next supper clubs" more={{ to: '/whats-on/', label: 'Everything that’s on' }} />

      <section className="enquire g-board" id="enquire" aria-labelledby="enquire-title">
        <div className="wrap enquire__inner">
          <div className="enquire__head">
            <p className="label">Enquire</p>
            <h2 id="enquire-title" className="display d-l">
              Tell us about your party
            </h2>
            <p className="enquire__intro">Six short questions, and {site.hireContact} will come back to you with menus, timings and pricing.</p>
            <a className="link" href={hireMailto}>
              {site.hireEmail}
            </a>
          </div>
          <Enquiry c={ENQUIRY} />
        </div>
      </section>
    </div>
  )
}
