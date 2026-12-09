import { useWhatsOn } from '../../shared/Events'
import { Logo } from '../../shared/Logo'
import { SiteHeader } from '../../shared/SiteHeader'
import { sitePath } from '../../shared/sites'
import { LARGE, SMALL } from '../data/facts'
import { HOURS_ROWS, openStatus } from '../data/hours'
import { CONTENT } from '../data/content'
import { site } from '../data/site'
import { useMode, type Mode } from '../lib/mode'
import { ModeToggle } from './ModeToggle'

const NAV = [
  { to: '/menu/', label: 'Menus', hint: 'Brunch · lunch · dinner · drinks · kids' },
  // ordering happens on this site, skinned over Storekit
  ...(site.orders ? [{ to: '/order/', label: 'Order online', hint: 'Click & collect' }] : []),
  // only while something's coming up
  { to: '/whats-on/', label: 'What’s on', hint: 'Supper clubs, parties and nights out', whatsOn: true },
  { to: '/private-hire/', label: 'Private hire', hint: `Up to ${SMALL.limits.seated} upstairs · ${LARGE.limits.standing ?? LARGE.limits.seated} in the building` },
  { to: '/', label: 'Find us', hint: site.nearby, scrollTo: 'find-us' },
]

/* The bar takes the colour of whatever the page opens on. */
function groundFor(mode: Mode) {
  return (path: string, overHero: boolean) => {
    if (path === '/') return overHero ? 'photo' : mode === 'evening' ? 'night' : 'cream'
    if (path.startsWith('/menu')) return mode === 'evening' ? 'night' : 'feast'
    if (path.startsWith('/whats-on')) return mode === 'evening' ? 'night' : 'cream'
    if (path.startsWith('/private-hire')) return 'wall'
    if (path.startsWith('/book') || path.startsWith('/order')) return 'board'
    return 'cream'
  }
}

export function Header() {
  const { mode, now } = useMode()
  const on = useWhatsOn(CONTENT.events)
  const nav = NAV.filter((n) => on || !n.whatsOn).map(({ whatsOn: _w, ...n }) => n)
  return (
    <SiteHeader
      brand={<Logo className="top__logo" />}
      brandLabel={site.name}
      nav={nav}
      outbound={[{ href: site.giftCards, label: 'Gift cards', hint: 'Bought online' }]}
      ground={groundFor(mode)}
      heroHome
      status={openStatus(now)}
      right={<ModeToggle className="top__mode" />}
      sheetExtra={<ModeToggle />}
      hours={HOURS_ROWS}
      address={site.address.oneLine}
      book={{ to: '/book/', label: 'Book a table', hint: 'Brunch, lunch or dinner' }}
      notice={CONTENT.announcement}
      others={[
        { href: sitePath('archway'), label: 'Archie’s Archway', hint: 'Brunch, coffee and plants on Highgate Hill' },
        { href: sitePath('hub'), label: 'All Archie’s', hint: 'Herne Hill and Archway' },
      ]}
    />
  )
}
