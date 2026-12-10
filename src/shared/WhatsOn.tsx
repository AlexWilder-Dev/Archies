import { m as motion } from 'framer-motion'
import { Link, Navigate } from 'react-router-dom'
import { useLive, useNow } from './clock'
import { BUILD_DAY, numberWord, type EventContent } from './content'
import { eventDate, useUpcoming } from './Events'
import { media, type PhotoName } from './media'
import { Photo } from './Photo'
import { addDays, parseKey, DAY_NAMES } from './time'
import './styles/whatson.css'

const ease = [0.22, 1, 0.36, 1] as const

export interface WhatsOnConfig {
  events: EventContent[]
  /** "Herne Hill", over the title */
  place: string
  intro: string
  /** the page's ground (a g-* class), and the band at the end */
  ground: string
  endGround: string
  /** photos for events that don't name one, taken in turn */
  photos: PhotoName[]
  hire: { to: string; title: string; text: string; label: string }
  follow: { href: string; title: string; text: string; label: string }
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** "One date coming up", "Three dates coming up, and every week", "Every week" */
function count(list: EventContent[]) {
  const dates = list.filter((e) => e.repeat !== 'weekly').length
  const weekly = list.length > dates
  if (!dates) return 'Every week'
  return `${dates === 1 ? 'One date' : `${cap(numberWord(dates))} dates`} coming up${weekly ? ', and every week' : ''}`
}

/** "Tonight", "Tomorrow", "This Friday": how soon, while it's within the week. */
function soon(e: EventContent, today: string) {
  const evening = !!e.start && e.start >= '17:00'
  if (e.date === today) return evening ? 'Tonight' : 'Today'
  if (e.date === addDays(today, 1)) return evening ? 'Tomorrow night' : 'Tomorrow'
  for (let n = 2; n < 7; n++) if (e.date === addDays(today, n)) return `This ${DAY_NAMES[parseKey(e.date).weekday]}`
  return undefined
}

/** What's on: every event coming up at one restaurant, soonest first, each as a poster.
    The page only exists while there's something on: the build leaves it out when there's
    nothing, and once the last date has passed in the visitor's browser it goes home. */
export function WhatsOn({ c }: { c: WhatsOnConfig }) {
  const list = useUpcoming(c.events)
  const now = useNow()
  const today = useLive() ? now.key : BUILD_DAY
  if (!list.length) return <Navigate to="/" replace />
  const ownPhoto = (e: EventContent) => (e.photo && e.photo in media ? (e.photo as PhotoName) : undefined)
  // the stand-in photos, leaving out any an event has chosen for itself
  const chosen = new Set(list.map(ownPhoto))
  const spares = c.photos.filter((p) => !chosen.has(p))
  const pool = spares.length ? spares : c.photos
  let spare = 0
  return (
    <div className="whatson page">
      <section className={`wo ${c.ground}`} aria-labelledby="wo-title">
        <div className="wrap">
          <motion.header className="wo__head" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease }}>
            <p className="label">{c.place}</p>
            <h1 id="wo-title" className="display d-xl">
              What’s on
            </h1>
            <p className="lede">{c.intro}</p>
            <p className="wo__count sign">{count(list)}</p>
          </motion.header>

          <ol className="wo__list">
            {list.map((e, i) => {
              const own = ownPhoto(e)
              const photo = own ?? pool[spare++ % pool.length]
              const w = eventDate(e)
              const when = soon(e, today)
              return (
                <motion.li
                  key={e.id}
                  className={`wo-event ${e.soldOut ? 'is-sold' : ''}`}
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '0px 0px -10% 0px' }}
                  transition={{ duration: 0.8, ease }}
                >
                  <div className="wo-event__pic">
                    <div className="wo-event__arch arch">
                      {/* the restaurant's own photo stands in when the event has none, so it says nothing of the event */}
                      <Photo name={photo} shape="none" eager={i === 0} sizes="(max-width: 900px) min(86vw, 520px), 38vw" alt={own ? undefined : ''} />
                    </div>
                    {e.soldOut && (
                      <p className="wo-stamp sign" aria-hidden="true">
                        Sold out
                      </p>
                    )}
                    <p className="wo-ticket" aria-hidden="true">
                      <span className="wo-ticket__card">
                        <span className="wo-ticket__wd sign">{w.weekdayShort}</span>
                        <span className="wo-ticket__d">{w.day}</span>
                        <span className="wo-ticket__m sign">{w.month}</span>
                      </span>
                    </p>
                  </div>
                  <div className="wo-event__body">
                    {when && <p className="label wo-event__soon">{when}</p>}
                    <h2 className="display d-l wo-event__title">{e.title}</h2>
                    <p className="wo-event__when">
                      <time dateTime={w.iso}>
                        {w.on(w.monthLong)}
                        {w.time ? `, ${w.time}` : ''}
                      </time>
                      {e.price && <span className="wo-event__price"> · {e.price}</span>}
                    </p>
                    <p className="wo-event__desc">{e.description}</p>
                    {e.soldOut ? (
                      <p className="wo-event__sold sign">Sold out</p>
                    ) : (
                      e.link && (
                        <a className="btn" href={e.link} target="_blank" rel="noreferrer">
                          {e.linkText || 'Find out more'}
                          <span className="sr-only">: {e.title}</span>
                        </a>
                      )
                    )}
                  </div>
                </motion.li>
              )
            })}
          </ol>
        </div>
      </section>

      <section className={`wo-end ${c.endGround}`} aria-label="More from us">
        <div className="wrap wo-end__inner">
          <div className="wo-end__col">
            <h2 className="display d-m">{c.hire.title}</h2>
            <p>{c.hire.text}</p>
            <Link to={c.hire.to} className="link">
              {c.hire.label}
            </Link>
          </div>
          <div className="wo-end__col">
            <h2 className="display d-m">{c.follow.title}</h2>
            <p>{c.follow.text}</p>
            <a className="link" href={c.follow.href} target="_blank" rel="noreferrer">
              {c.follow.label}
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
