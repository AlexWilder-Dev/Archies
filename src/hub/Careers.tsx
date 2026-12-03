import { site as hh } from '../herne-hill/data/site'
import { AMono } from '../shared/Marks'
import { Photo } from '../shared/Photo'
import { sitePath } from '../shared/sites'
import { VENUES } from './venues'

// The roles and the address are the restaurant's own, from the careers page on archieslondon.co.uk
const APPLY = `mailto:${hh.email}?subject=${encodeURIComponent('Working at Archie’s')}`

export function Careers() {
  return (
    <div className="page careers">
      <section className="careers__head g-cream" aria-labelledby="careers-title">
        <div className="wrap">
          <div className="careers__intro">
            <p className="label">Careers</p>
            <h1 id="careers-title" className="display d-l">
              Work with us
            </h1>
            <p className="lede">We are always on the lookout for talented baristas, managers, chefs, bar and service staff to join our small and friendly team.</p>
            <p>
              If you’re interested in working with us, send your CV and a short intro to{' '}
              <a className="text-link" href={APPLY}>
                {hh.email}
              </a>
              . Tell us which restaurant you’d like, or whether either suits.
            </p>
            <div className="actions">
              <a className="btn" href={APPLY}>
                Send your CV
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="venues careers__venues g-cream" aria-labelledby="careers-where">
        <div className="wrap">
          <div className="venues__head">
            <p className="label">Where you’d work</p>
            <h2 id="careers-where" className="display d-m">
              Herne Hill and Archway
            </h2>
          </div>
          <div className="venues__grid">
            {VENUES.map((v) => (
              <article key={v.site} className={`venue ${v.ground}`} aria-labelledby={`${v.site}-work`}>
                <div className="venue__arch arch g-paper">
                  <AMono />
                  <h3 id={`${v.site}-work`} className="print venue__name">
                    {v.name}
                  </h3>
                  <p className="venue__line">{v.line}</p>
                  <a className="venue__window arch" href={sitePath(v.site)} aria-label={`Visit ${v.name}`}>
                    <Photo name={v.window} shape="none" sizes="(max-width: 900px) 80vw, 420px" />
                  </a>
                  <p className="venue__status">Opening hours</p>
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
                    {v.nearby}
                  </p>
                  <div className="actions venue__actions">
                    <a className="link" href={sitePath(v.site)}>
                      Visit {v.area}
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
