import { useWhatsOn } from '../../shared/Events'
import { SiteFooter } from '../../shared/SiteFooter'
import { CONTENT } from '../data/content'
import { HOURS_NOTE, HOURS_ROWS } from '../data/hours'
import { site } from '../data/site'

export function Footer() {
  const on = useWhatsOn(CONTENT.events)
  return (
    <SiteFooter
      venue={site.name}
      address={site.address.twoLines}
      maps={site.maps}
      hours={HOURS_ROWS}
      hoursNote={HOURS_NOTE}
      contact={
        <>
          <p>
            <a className="text-link" href={`tel:${site.tel}`}>
              {site.phone}
            </a>
          </p>
          <p>
            <a className="text-link" href={`mailto:${site.email}`}>
              {site.email}
            </a>
          </p>
          <p className="footer__soft">Private hire</p>
          <p>
            <a className="text-link" href={`mailto:${site.hireEmail}`}>
              {site.hireEmail}
            </a>
          </p>
        </>
      }
      follow={[
        { href: site.instagram, label: `Instagram ${site.instagramHandle}` },
        { href: site.facebook, label: 'Facebook' },
      ]}
      links={[
        ...(site.orders ? [{ to: '/order/', label: 'Order online' }] : []),
        ...(on ? [{ to: '/whats-on/', label: 'What’s on' }] : []),
        { to: '/private-hire/', label: 'Private hire' },
        { to: '/book/', label: 'Book a table' },
      ]}
      giftCards={site.giftCards}
      newsletter={site.newsletter}
      giftLine="Brunch, coffee or a round of spritzes, bought online."
      others={[{ site: 'herne-hill', name: 'Archie’s Herne Hill', line: 'Latin American dining and cocktails at 319–321 Railton Road, SE24' }]}
      tagline="Archway"
    />
  )
}
