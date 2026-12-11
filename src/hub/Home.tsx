import { CONTENT as AW_CONTENT } from '../archway/data/content'
import { CONTENT as HH_CONTENT } from '../herne-hill/data/content'
import { useLive, useNow } from '../shared/clock'
import { Logo } from '../shared/Logo'
import { coverScale, type PhotoName } from '../shared/media'
import { Events } from '../shared/Events'
import { Photo } from '../shared/Photo'
import { sitePath } from '../shared/sites'
import { Scottie, ScottieWoof, useKnock } from './Scottie'
import { VENUES } from './venues'
import { statusText } from '../shared/time'

// both restaurants' events, each marked with where it is
const ALL_EVENTS = [...HH_CONTENT.events.map((e) => ({ ...e, id: `herne-hill:${e.id}` })), ...AW_CONTENT.events.map((e) => ({ ...e, id: `archway:${e.id}` }))]

export function Home() {
  return (
    <div className="home hub-home">
      <Front />
      <Events
        events={ALL_EVENTS}
        ground="g-cream"
        intro="Supper clubs, pop-ups and parties at both restaurants."
        // each links to that restaurant's What's on page
        venueOf={(e) => (e.id.startsWith('archway:') ? { name: 'Archie’s Archway', href: sitePath('archway', 'whats-on/') } : { name: 'Archie’s Herne Hill', href: sitePath('herne-hill', 'whats-on/') })}
      />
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
