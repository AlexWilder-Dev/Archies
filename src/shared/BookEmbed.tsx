import { Link } from 'react-router-dom'
import { AMono } from './Marks'

/*
 * Book a table, through the restaurant's own SevenRooms booking page, shown
 * inside ours: real availability, and the booking goes straight into
 * SevenRooms. (BookView.tsx is our own booking form, for when SevenRooms'
 * API is connected; it isn't used while bookings run through this.)
 */

export interface BookEmbedConfig {
  venue: string
  /** a g-* class for the page */
  ground: string
  lede: string
  walkIn?: string
  /** the SevenRooms booking page; without one, the page asks people to email */
  bookings?: string
  email: string
  hours: readonly { days: string; hours: string }[]
  address: string
  nearby: string
  maps: string
  hireHref: string
  bigParty: string
  chargeNote?: string
}

export function BookEmbed({ c }: { c: BookEmbedConfig }) {
  return (
    <div className={`book page ${c.ground}`}>
      <section className="book-hero">
        <div className="wrap book-hero__inner">
          <div>
            <p className="label">{c.venue}</p>
            <h1 className="display d-xl">Book a table</h1>
            <p className="lede">{c.lede}</p>
          </div>
          {c.walkIn && (
            <aside className="walkin" aria-label="Walk-ins">
              <p className="label">Walk-ins welcome</p>
              <p>{c.walkIn}</p>
            </aside>
          )}
        </div>
      </section>

      <div className="wrap book__grid">
        <div className="book__main">
          {c.bookings ? (
            <>
              <div className="book-embed">
                <iframe className="book-embed__frame" src={c.bookings} title={`Book a table at ${c.venue}, with SevenRooms`} />
              </div>
              <p className="small book-embed__note">
                Bookings are taken by SevenRooms, which runs our reservations.{' '}
                <a className="text-link" href={c.bookings} target="_blank" rel="noreferrer">
                  Open it in a new tab
                </a>{' '}
                if it doesn’t show here.
              </p>
            </>
          ) : (
            <p className="lede">
              Email{' '}
              <a className="text-link" href={`mailto:${c.email}`}>
                {c.email}
              </a>{' '}
              and we’ll find you a table.
            </p>
          )}
        </div>

        <aside className="book__aside" aria-label="Before you book">
          <div className="ticket arch g-paper">
            <AMono />
            <p className="label ticket__title">Opening hours</p>
            <ul className="findus__rows findus__rows--hours">
              {c.hours.map((r) => (
                <li key={r.days}>
                  <span>{r.days}</span>
                  <span>{r.hours}</span>
                </li>
              ))}
            </ul>
            <p className="ticket__where">
              {c.address}
              <br />
              {c.nearby}
              <br />
              <a className="text-link" href={c.maps} target="_blank" rel="noreferrer">
                Directions
              </a>
            </p>
            <p className="small">{c.bigParty}</p>
            <Link to={c.hireHref} state={{ scrollTo: 'enquire' }} className="btn btn--sm">
              Group &amp; private hire enquiry
            </Link>
            {c.chargeNote && <p className="small muted">{c.chargeNote}</p>}
          </div>
        </aside>
      </div>
    </div>
  )
}
