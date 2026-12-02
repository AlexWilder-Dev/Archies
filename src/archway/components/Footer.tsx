import { SiteFooter } from '../../shared/SiteFooter'
import { HOURS_ROWS } from '../data/hours'
import { site } from '../data/site'

export function Footer() {
  return (
    <SiteFooter
      venue={site.name}
      address={['36 Highgate Hill', 'Archway, London N19 5NL']}
      maps={site.maps}
      hours={HOURS_ROWS}
      hoursNote="The kitchen closes an hour before closing"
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
        { href: site.orders, label: 'Order online' },
      ]}
      links={[
        { to: '/private-hire/', label: 'Private hire' },
        { to: '/book/', label: 'Book a table' },
      ]}
      giftCards={site.giftCards}
      giftLine="Brunch, coffee or a round of spritzes, bought online."
      others={[{ site: 'herne-hill', name: 'Archie’s Herne Hill', line: 'Latin American dining and cocktails at 319–321 Railton Road, SE24' }]}
      tagline="Archway"
    />
  )
}
