import { Link } from 'react-router-dom'
import { HOURS_ROWS as AW_HOURS } from '../archway/data/hours'
import { site as aw } from '../archway/data/site'
import { HOURS_ROWS as HH_HOURS } from '../herne-hill/data/hours'
import { site as hh } from '../herne-hill/data/site'
import { useYear } from '../shared/clock'
import { Logo } from '../shared/Logo'
import { Newsletter } from '../shared/Newsletter'
import { SiteHeader } from '../shared/SiteHeader'
import { CONTENT } from './content'
import { sitePath } from '../shared/sites'

export function Header() {
  return (
    <SiteHeader
      brand={<Logo className="top__logo" />}
      brandLabel="Archie’s"
      // private hire lives on each restaurant's own Private hire page
      nav={[]}
      cross={[
        { href: sitePath('herne-hill'), label: 'Herne Hill', hint: 'Latin American dining and cocktails, SE24' },
        { href: sitePath('archway'), label: 'Archway', hint: 'All-day brunch, coffee and cocktails, N19' },
      ]}
      outbound={[{ href: hh.giftCards, label: 'Gift cards', hint: 'Bought online' }]}
      ground={() => 'cream'}
      hours={[...HH_HOURS.map((r) => ({ days: `Herne Hill · ${r.short}`, hours: r.hours })), ...AW_HOURS.map((r) => ({ days: `Archway · ${r.short}`, hours: r.hours }))]}
      address={`${hh.address.line1.replace(/^[\d–-]+\s*/, '')}, ${hh.address.postcode.split(' ')[0]} · ${aw.address.line1.replace(/^[\d–-]+\s*/, '')}, ${aw.address.postcode.split(' ')[0]}`}
      book={{ to: '/', label: 'Book a table', hint: 'Herne Hill or Archway', scrollTo: 'venues' }}
      notice={CONTENT.announcement}
    />
  )
}

/** On phones: straight to either restaurant. */
export function HubBar() {
  return (
    <nav className="mobile-bar hub-bar" aria-label="The restaurants">
      <a href={sitePath('herne-hill')} className="mobile-bar__item">
        Herne Hill
      </a>
      <a href={sitePath('archway')} className="mobile-bar__primary">
        Archway
      </a>
    </nav>
  )
}

export function Footer() {
  const year = useYear()
  return (
    <footer className="footer g-night">
      <div className="wrap">
        <div className="footer__band">
          <div className="footer__news">
            {/* (both restaurants sign people up to the same list) */}
            <Newsletter action={hh.newsletter ?? aw.newsletter} />
          </div>
          <div className="footer__gift">
            <p className="label">Gift cards</p>
            <p>Brunch, dinner or cocktails at Archie’s, bought online.</p>
            <a className="btn btn--sm" href={hh.giftCards} target="_blank" rel="noreferrer">
              Buy a gift card
            </a>
          </div>
          <div className="footer__sister">
            <p className="label">The restaurants</p>
            <a className="footer__other" href={sitePath('herne-hill')}>
              <span className="footer__other-name">Archie’s Herne Hill</span>
              <span className="footer__other-line">
                {hh.address.line1}, {hh.address.postcode.split(' ')[0]}
              </span>
            </a>
            <a className="footer__other" href={sitePath('archway')}>
              <span className="footer__other-name">Archie’s Archway</span>
              <span className="footer__other-line">
                {aw.address.line1}, {aw.address.postcode.split(' ')[0]}
              </span>
            </a>
          </div>
        </div>

        <div className="footer__cols">
          <div>
            <p className="label">Herne Hill</p>
            <address>
              {hh.address.twoLines[0]}
              <br />
              {hh.address.twoLines[1]}
            </address>
            {HH_HOURS.map((r) => (
              <p key={r.short} className="footer__row">
                <span>{r.short}</span>
                <span>{r.hours}</span>
              </p>
            ))}
          </div>
          <div>
            <p className="label">Archway</p>
            <address>
              {aw.address.twoLines[0]}
              <br />
              {aw.address.twoLines[1]}
            </address>
            {AW_HOURS.map((r) => (
              <p key={r.short} className="footer__row">
                <span>{r.short}</span>
                <span>{r.hours}</span>
              </p>
            ))}
          </div>
          <div>
            <p className="label">Get in touch</p>
            <p>
              <a className="text-link" href={`mailto:${hh.email}`}>
                {hh.email}
              </a>
            </p>
            <p>
              Archway:{' '}
              <a className="text-link" href={`tel:${aw.tel}`}>
                {aw.phone}
              </a>
            </p>
            <p className="footer__soft">{hh.hireEmail === aw.hireEmail ? 'Private hire, both restaurants' : 'Private hire'}</p>
            {[...new Set([hh.hireEmail, aw.hireEmail])].map((e) => (
              <p key={e}>
                <a className="text-link" href={`mailto:${e}`}>
                  {e}
                </a>
              </p>
            ))}
          </div>
          <div>
            <p className="label">Follow</p>
            <ul className="footer__links">
              <li>
                <a href={hh.instagram} target="_blank" rel="noreferrer">
                  Herne Hill {hh.instagramHandle}
                </a>
              </li>
              <li>
                <a href={aw.instagram} target="_blank" rel="noreferrer">
                  Archway {aw.instagramHandle}
                </a>
              </li>
              <li>
                <a href={hh.facebook} target="_blank" rel="noreferrer">
                  Herne Hill on Facebook
                </a>
              </li>
              <li>
                <a href={aw.facebook} target="_blank" rel="noreferrer">
                  Archway on Facebook
                </a>
              </li>
              <li>
                <a href={sitePath('herne-hill', 'private-hire/')}>Private hire in Herne Hill</a>
              </li>
              <li>
                <a href={sitePath('archway', 'private-hire/')}>Private hire in Archway</a>
              </li>
              <li>
                <Link to="/careers/">Careers</Link>
              </li>
              <li>
                <Link to="/privacy/">Privacy</Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="footer__mark" aria-hidden="true">
        <Logo className="footer__logo" title="" />
      </div>

      <div className="wrap footer__base">
        <span>© {year} Archie’s · Herne Hill and Archway</span>
        <span>Site by AlexWilder-Dev</span>
      </div>
    </footer>
  )
}
