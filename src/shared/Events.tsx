import { m as motion } from 'framer-motion'
import { useLive, useNow } from './clock'
import { BUILD_DAY, fmtClock, timeRange, upcoming, type EventContent } from './content'
import { parseKey } from './time'

const ease = [0.22, 1, 0.36, 1] as const

const dayName = new Intl.DateTimeFormat('en-GB', { weekday: 'long', timeZone: 'UTC' })
const monthName = new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' })

/** Events from today on. Prerendered pages and the first render in the browser
    use the build date, so they agree; then the visitor's own date takes over. */
export function useUpcoming(events: EventContent[]) {
  const now = useNow()
  return upcoming(events, useLive() ? now.key : BUILD_DAY)
}

interface Props {
  events: EventContent[]
  title?: string
  intro?: string
  /** a g-* ground */
  ground: string
  id?: string
  /** on the main site: which restaurant each event is at */
  venueOf?: (e: EventContent) => { name: string; href: string } | undefined
}

/** What's on: supper clubs, pop-ups and parties, soonest first. Nothing at all when there are none. */
export function Events({ events, title = 'What’s on', intro, ground, id = 'whats-on', venueOf }: Props) {
  const list = useUpcoming(events)
  if (!list.length) return null
  return (
    <section className={`events ${ground}`} id={id} aria-labelledby={`${id}-title`}>
      <div className="wrap events__inner">
        <div className="events__head">
          <p className="label">Coming up</p>
          <h2 id={`${id}-title`} className="display d-l">
            {title}
          </h2>
          {intro && <p className="lede">{intro}</p>}
        </div>
        <ol className="events__list">
          {list.map((e, i) => {
            const d = parseKey(e.date)
            const when = new Date(Date.UTC(d.y, d.m - 1, d.d))
            const venue = venueOf?.(e)
            return (
              <motion.li key={e.id} className="event" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '0px 0px -8% 0px' }} transition={{ duration: 0.7, delay: i * 0.06, ease }}>
                <p className="event__date" aria-hidden="true">
                  <span className="event__day">{d.d}</span>
                  <span className="event__month sign">{monthName.format(when)}</span>
                </p>
                <div className="event__body">
                  <h3 className="event__title">{e.title}</h3>
                  <p className="event__meta">
                    <time dateTime={e.start ? `${e.date}T${e.start}` : e.date}>
                      {dayName.format(when)} {d.d} {monthName.format(when)}
                      {e.start ? `, ${e.end ? timeRange(e.start, e.end) : `from ${fmtClock(e.start)}`}` : ''}
                    </time>
                    {e.price && <span> · {e.price}</span>}
                    {venue && (
                      <span>
                        {' · '}
                        <a className="text-link" href={venue.href}>
                          {venue.name}
                        </a>
                      </span>
                    )}
                  </p>
                  <p className="event__desc">{e.description}</p>
                  {e.soldOut ? (
                    <p className="event__sold sign">Sold out</p>
                  ) : (
                    e.link && (
                      <a className="link" href={e.link} target="_blank" rel="noreferrer">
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
  )
}
