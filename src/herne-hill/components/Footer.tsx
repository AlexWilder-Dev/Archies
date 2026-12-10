import { useWhatsOn } from '../../shared/Events'
import { SiteFooter } from '../../shared/SiteFooter'
import { CONTENT } from '../data/content'
import { DINNER_DAYS_TEXT, DINNER_FROM, LUNCH_FROM } from '../data/facts'
import { HOURS_ROWS } from '../data/hours'
import { site } from '../data/site'

export function Footer() {
  const on = useWhatsOn(CONTENT.events)
  return (
    <SiteFooter
      venue={site.name}
      address={site.address.twoLines}
      maps={site.maps}
      hours={HOURS_ROWS}
      hoursNote={`Lunch from ${LUNCH_FROM} · dinner ${DINNER_DAYS_TEXT} from ${DINNER_FROM}`}
      contact={
        <>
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
      giftLine="Brunch, dinner or a round of margaritas, bought online."
      others={[{ site: 'archway', name: 'Archie’s Archway', line: 'All-day brunch, coffee and cocktails at 36 Highgate Hill, N19' }]}
      tagline="Herne Hill"
    />
  )
}
