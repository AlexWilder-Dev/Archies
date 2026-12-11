import { m as motion } from 'framer-motion'
import { useRef, useState } from 'react'
import { Enquiry } from '../../shared/Enquiry'
import { Pinned } from '../../shared/Marks'
import { Photo } from '../../shared/Photo'
import { ENQUIRY, SPACES, type SpaceId } from '../data/hire'
import { FEASTS } from '../data/menu'
import { hireMailto, site } from '../data/site'
import { FEAST_FROM, FEAST_PRICES, LARGE, SMALL, seats } from '../data/facts'
import { numberWord } from '../../shared/content'
import { FeastCard } from '../../shared/MenuView'
import { jumpTo, useFlicker } from '../../shared/a11y'
import { spot } from '../data/spots'

const ease = [0.22, 1, 0.36, 1] as const

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** the specs for each space: guests from the capacities, the rest as written in the CMS */
const specs = (s: (typeof SPACES)[number]): [string, string][] => [
  ...s.details.slice(0, 1).map((d): [string, string] => [d.label, d.value]),
  ['Guests', cap(seats(s))],
  ...s.details.slice(1).map((d): [string, string] => [d.label, d.value]),
]

/** a pinned print's photo, caption and crop, from its spot (data/spots.ts) */
const pin = (key: string, caption?: string) => {
  const s = spot(key, caption)
  return { name: s.name!, caption: s.caption, position: s.position }
}

export function PrivateHire() {
  const [preset, setPreset] = useState<{ id: SpaceId; n: number } | null>(null)
  const wall = useRef<HTMLDivElement>(null)
  const flicker = useFlicker()
  const enquire = (id?: SpaceId) => {
    if (id) setPreset((p) => ({ id, n: (p?.n ?? 0) + 1 }))
    jumpTo('enquire')
  }

  return (
    <div className="hire page">
      <section className="hire-hero g-wall" aria-labelledby="hire-title">
        <div className="hire-hero__inner">
          <motion.div className="hire-hero__text" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease }}>
            <p className="label">Private hire &amp; events</p>
            <h1 id="hire-title" className="display d-xl">
              Parties at Archie’s
            </h1>
            <p className="lede">Birthdays, weddings and work dos, in the private dining room upstairs or across the whole building, with set feasting menus from {FEAST_FROM}.</p>
            <dl className="hire-facts">
              <div>
                <dt>{SMALL.name.replace(/^The /, '')}</dt>
                <dd>{cap(seats(SMALL))}</dd>
              </div>
              <div>
                <dt>The whole building</dt>
                <dd>{cap(seats(LARGE)).replace(' or ', ' · ')}</dd>
              </div>
            </dl>
            <div className="actions">
              <button type="button" className="btn" onClick={() => enquire()}>
                Make an enquiry
              </button>
              <a className="link" href={hireMailto}>
                {site.hireEmail}
              </a>
            </div>
            <motion.span
              className="neon hire-hero__neon"
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={flicker.on}
              transition={{ ...flicker.transition, delay: 0.8 }}
            >
              party
            </motion.span>
          </motion.div>

          <div className="hire-hero__wall" ref={wall}>
            <Pinned eager wall={wall} {...pin('hire_wall_1')} r={-3} x="2%" y="5%" w="50%" ar="6 / 5" z={2} sizes="(max-width: 900px) 70vw, 30vw" />
            <Pinned wall={wall} {...pin('hire_wall_2', `Upstairs, up to ${SMALL.limits.seated}`)} r={5} x="57%" y="0%" w="36%" z={3} delay={0.08} />
            <Pinned wall={wall} {...pin('hire_wall_3')} r={-2} x="9%" y="58%" w="35%" ar="4 / 3.4" z={4} delay={0.16} />
            <Pinned wall={wall} {...pin('hire_wall_4', `Feasting, ${FEAST_PRICES}`)} r={4} x="51%" y="56%" w="42%" ar="4 / 3" z={5} delay={0.24} />
          </div>
        </div>
      </section>

      <section className="spaces g-cream" aria-labelledby="spaces-title">
        <div className="wrap">
          <div className="spaces__head">
            <p className="label">Two spaces</p>
            <h2 id="spaces-title" className="display d-l">
              Upstairs, or the whole building
            </h2>
          </div>
          <div className="spaces__grid">
            {SPACES.map((s, i) => (
              <motion.article
                key={s.id}
                id={s.id}
                className="space"
                aria-labelledby={`${s.id}-title`}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '0px 0px -10% 0px' }}
                transition={{ duration: 0.9, delay: i * 0.12, ease }}
              >
                <div className="space__window arch">
                  <Photo name={s.photo} shape="none" sizes="(max-width: 900px) 92vw, 46vw" />
                </div>
                <p className="label space__where">{s.where}</p>
                <h3 id={`${s.id}-title`} className="print space__name">
                  {s.name}
                </h3>
                <p className="space__blurb">{s.blurb}</p>
                <dl className="space__specs">
                  {specs(s).map(([k, v]) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
                <button type="button" className="btn" onClick={() => enquire(s.id)}>
                  Enquire about this space
                </button>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <section className="hire-feasts g-feast" aria-labelledby="feast-menus-title">
        <div className="wrap">
          <div className="feasts__head">
            <p className="label">For the whole table</p>
            <h2 id="feast-menus-title" className="print feasts__title">
              Feasting menus
            </h2>
            <p>Sharing plates to start, then the big plates from the grill, all served with sides. Both menus work upstairs or across the whole building.</p>
          </div>
          <div className="feasts__cards hire-feasts__cards">
            {FEASTS.map((f) => (
              <FeastCard key={f.id} f={f} />
            ))}
          </div>
        </div>
      </section>

      <section className="enquire g-board" id="enquire" aria-labelledby="enquire-title">
        <div className="wrap enquire__inner">
          <div className="enquire__head">
            <p className="label">Enquire</p>
            <h2 id="enquire-title" className="display d-l">
              Tell us about your party
            </h2>
            <p className="enquire__intro">
              {numberWord(SPACES.length > 1 ? 7 : 6)} short questions, and {site.hireContact} will come back to you about menus, pricing and the details.
            </p>
            <a className="link" href={hireMailto}>
              {site.hireEmail}
            </a>
          </div>
          <Enquiry c={ENQUIRY} preset={preset} />
        </div>
      </section>
    </div>
  )
}
