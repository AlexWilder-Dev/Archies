import { Link, useLocation } from 'react-router-dom'

interface Props {
  /** pages where the bar offers an enquiry instead of the menus */
  hirePath: string
  menuLabel?: string
}

/** Booking within thumb's reach on phones, on every page but booking and ordering, which have their own. */
export function MobileBar({ hirePath, menuLabel = 'Menus' }: Props) {
  const { pathname } = useLocation()
  if (pathname.startsWith('/book') || pathname.startsWith('/order')) return null
  const onHire = pathname.startsWith(hirePath)
  return (
    <nav className="mobile-bar" aria-label="Quick actions">
      <Link to={onHire ? '/book/' : '/menu/'} className="mobile-bar__item">
        {onHire ? 'Book a table' : menuLabel}
      </Link>
      {onHire ? (
        <button type="button" className="mobile-bar__primary" onClick={() => document.getElementById('enquire')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
          Enquire
        </button>
      ) : (
        <Link to="/book/" className="mobile-bar__primary">
          Book a table
        </Link>
      )}
    </nav>
  )
}
