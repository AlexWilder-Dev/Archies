import { useNow } from '../../shared/clock'
import { useWhatsOn } from '../../shared/Events'
import { Logo } from '../../shared/Logo'
import { SiteHeader } from '../../shared/SiteHeader'
import { sitePath } from '../../shared/sites'
import { SEATS } from '../data/facts'
import { HOURS_ROWS, openStatus } from '../data/hours'
import { CONTENT } from '../data/content'
import { site } from '../data/site'

const NAV = [
  { to: '/menu/', label: 'Menus', hint: 'Breakfast · lunch · drinks' },
  // ordering happens on this site, skinned over Storekit
  ...(site.orders ? [{ to: '/order/', label: 'Order online', hint: 'Click & collect' }] : []),
  // only while something's coming up
  { to: '/whats-on/', label: 'What’s on', hint: 'Supper clubs and pop-ups', whatsOn: true },
  { to: '/private-hire/', label: 'Private hire', hint: `Up to ${SEATS.replace(' or ', ' · ')}` },
  { to: '/', label: 'Find us', hint: site.nearby, scrollTo: 'find-us' },
]

/* The bar wears the colour of the page: plaster, the menu green, the chalkboard. */
function groundFor(path: string, overHero: boolean) {
  if (path === '/') return overHero ? 'photo' : 'plaster'
  if (path.startsWith('/menu')) return 'green'
  if (path.startsWith('/book')) return 'board'
  if (path.startsWith('/order')) return 'green'
  if (path.startsWith('/whats-on')) return 'board'
  return 'plaster'
}

export function Header() {
  const now = useNow()
  const on = useWhatsOn(CONTENT.events)
  const nav = NAV.filter((n) => on || !n.whatsOn).map(({ whatsOn: _w, ...n }) => n)
  return (
    <SiteHeader
      brand={
        <span className="aw-brand">
          <Logo className="top__logo" />
          <span className="aw-brand__place sign">Archway</span>
        </span>
      }
      brandLabel={site.name}
      nav={nav}
      outbound={[{ href: site.giftCards, label: 'Gift cards', hint: 'Bought online' }]}
      ground={groundFor}
      heroHome
      status={openStatus(now)}
      right={
        <a className="top__phone sign" href={`tel:${site.tel}`}>
          {site.phone}
        </a>
      }
      sheetExtra={
        <a className="sheet__phone" href={`tel:${site.tel}`}>
          Call {site.phone}
        </a>
      }
      hours={HOURS_ROWS}
      address={site.address.oneLine}
      book={{ to: '/book/', label: 'Book a table', hint: 'Breakfast, brunch or lunch' }}
      notice={CONTENT.announcement}
      others={[
        { href: sitePath('herne-hill'), label: 'Archie’s Herne Hill', hint: 'Latin American dining and cocktails, late Wed–Sat' },
        { href: sitePath('hub'), label: 'All Archie’s', hint: 'Herne Hill and Archway' },
      ]}
    />
  )
}
