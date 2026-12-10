import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useYear } from './clock'
import { Logo } from './Logo'
import { Newsletter } from './Newsletter'
import { sitePath, type SiteId } from './sites'

export interface FooterProps {
  venue: string
  address: [string, string]
  maps: string
  hours: readonly { days: string; hours: string }[]
  hoursNote?: string
  contact: ReactNode
  follow: { href: string; label: string }[]
  links: { to: string; label: string }[]
  giftCards: string
  giftLine: string
  /** the Mailchimp sign-up address; without it there's no sign-up box */
  newsletter?: string
  /** the other Archie's, linked from every page */
  others: { site: SiteId; name: string; line: string }[]
  /** a word under the big wordmark, e.g. ARCHWAY */
  tagline?: string
}

export function SiteFooter(p: FooterProps) {
  const year = useYear()
  return (
    <footer className="footer g-night">
      <div className="wrap">
        <div className="footer__band">
          <div className="footer__news">
            <Newsletter action={p.newsletter} />
          </div>
          <div className="footer__gift">
            <p className="label">Gift cards</p>
            <p>{p.giftLine}</p>
            <a className="btn btn--sm" href={p.giftCards} target="_blank" rel="noreferrer">
              Buy a gift card
            </a>
          </div>
          <div className="footer__sister">
            <p className="label">{p.others.length > 1 ? 'More Archie’s' : 'Our other Archie’s'}</p>
            {p.others.map((o) => (
              <a key={o.site} className="footer__other" href={sitePath(o.site)}>
                <span className="footer__other-name">{o.name}</span>
                <span className="footer__other-line">{o.line}</span>
              </a>
            ))}
          </div>
        </div>

        <div className="footer__cols">
          <div>
            <p className="label">Visit</p>
            <address>
              {p.address[0]}
              <br />
              {p.address[1]}
            </address>
            <a className="link" href={p.maps} target="_blank" rel="noreferrer">
              Directions
            </a>
          </div>
          <div>
            <p className="label">Hours</p>
            {p.hours.map((r) => (
              <p key={r.days} className="footer__row">
                <span>{r.days}</span>
                <span>{r.hours}</span>
              </p>
            ))}
            {p.hoursNote && <p className="footer__soft">{p.hoursNote}</p>}
          </div>
          <div>
            <p className="label">Get in touch</p>
            {p.contact}
          </div>
          <div>
            <p className="label">Follow</p>
            <ul className="footer__links">
              {p.follow.map((f) => (
                <li key={f.href}>
                  <a href={f.href} target="_blank" rel="noreferrer">
                    {f.label}
                  </a>
                </li>
              ))}
              {p.links.map((l) => (
                <li key={l.to}>
                  <Link to={l.to}>{l.label}</Link>
                </li>
              ))}
              {/* one careers page, on the main site, for both restaurants */}
              <li>
                <a href={sitePath('hub', 'careers/')}>Careers</a>
              </li>
              <li>
                <a href={sitePath('hub', 'privacy/')}>Privacy</a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="footer__mark" aria-hidden="true">
        <Logo className="footer__logo" title="" />
        {p.tagline && <p className="footer__tagline sign">{p.tagline}</p>}
      </div>

      <div className="wrap footer__base">
        <span>
          © {year} {p.venue} · part of <a href={sitePath('hub')}>Archie’s</a>
        </span>
        <span>Site by AlexWilder-Dev</span>
      </div>
    </footer>
  )
}
