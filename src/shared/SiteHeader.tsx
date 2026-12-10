import { AnimatePresence, m as motion, useMotionValueEvent, useScroll } from 'framer-motion'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import type { Announcement } from './content'
import { Notice } from './Notice'
import { statusText, type OpenStatus } from './time'

export interface NavItem {
  to: string
  label: string
  hint?: string
  scrollTo?: string
}

export interface SiteHeaderProps {
  /** the logo, in the bar and as the home link */
  brand: ReactNode
  brandLabel: string
  nav: NavItem[]
  /** links to the other Archie's sites, in the same tab */
  cross?: { href: string; label: string; hint?: string }[]
  /** extra links that leave this site (gift cards, orders) */
  outbound?: { href: string; label: string; hint?: string }[]
  /** which g-* ground the bar wears for a path; 'photo' is clear, over the hero */
  ground: (path: string, overHero: boolean) => string
  heroHome?: boolean
  status?: OpenStatus
  right?: ReactNode
  sheetExtra?: ReactNode
  hours: readonly { days: string; hours: string }[]
  address: string
  book: { to: string; label: string; hint?: string; scrollTo?: string }
  /** the other Archie's, in the phone menu */
  others?: { href: string; label: string; hint: string }[]
  /** the announcement strip, from the CMS */
  notice?: Announcement | null
}

/* The bar takes the colour of whatever the page opens on. Over a home page
   photograph it is clear; it slides away while you read and comes back when
   you scroll up. */
export function SiteHeader(p: SiteHeaderProps) {
  const { scrollY } = useScroll()
  // only whether the bar is still over the photo, so scrolling re-draws it only when that changes
  const [pastHero, setPastHero] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [open, setOpen] = useState(false)
  const loc = useLocation()
  const sheet = useRef<HTMLDivElement>(null)
  const burger = useRef<HTMLButtonElement>(null)

  useMotionValueEvent(scrollY, 'change', (v) => {
    const prev = scrollY.getPrevious() ?? 0
    setPastHero(v >= window.innerHeight * 0.86)
    if (v < 160) setHidden(false)
    else if (v > prev + 6) setHidden(true)
    else if (v < prev - 10) setHidden(false)
  })
  useEffect(() => {
    document.documentElement.dataset.topHidden = String(hidden && !open)
  }, [hidden, open])
  useEffect(() => setOpen(false), [loc.pathname, loc.key])
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    // while the phone menu is open, the page behind it can't be reached
    for (const el of document.querySelectorAll('#main, footer, .mobile-bar')) (el as HTMLElement).inert = open
    if (!open) return
    sheet.current?.querySelector<HTMLElement>('a, button')?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    const wide = window.matchMedia('(min-width: 901px)')
    const onWide = () => wide.matches && setOpen(false)
    window.addEventListener('keydown', onKey)
    wide.addEventListener('change', onWide)
    return () => {
      window.removeEventListener('keydown', onKey)
      wide.removeEventListener('change', onWide)
    }
  }, [open])

  const close = () => {
    setOpen(false)
    burger.current?.focus()
  }

  const home = loc.pathname === '/'
  const overHero = !!p.heroHome && home && !pastHero
  const ground = open ? 'board' : p.ground(loc.pathname, overHero)

  return (
    <header className={`top g-${ground} ${ground === 'photo' ? '' : 'is-solid'} ${hidden && !open ? 'is-hidden' : ''} ${overHero && !open ? 'is-over-hero' : ''}`}>
      <a
        href="#main"
        className="skip"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('main')?.focus()
        }}
      >
        Skip to content
      </a>
      <Notice notice={p.notice} />
      <div className="top__inner">
        <Link to="/" className="top__brand" aria-label={`${p.brandLabel}, home`}>
          {p.brand}
        </Link>
        <nav className="top__nav" aria-label="Main">
          {p.cross?.map((o) => (
            <a key={o.label} className="top__link sign" href={o.href}>
              {o.label}
            </a>
          ))}
          {p.nav.map((n) =>
            n.scrollTo ? (
              // a section of a page: a real #link, so it works in a new tab too, and never "the current page"
              <Link key={n.label} to={{ pathname: n.to, hash: n.scrollTo }} state={{ scrollTo: n.scrollTo }} className="top__link sign">
                {n.label}
              </Link>
            ) : (
              <NavLink key={n.label} to={n.to} end={n.to === '/'} className={({ isActive }) => `top__link sign ${isActive ? 'is-active' : ''}`}>
                {n.label}
              </NavLink>
            ),
          )}
          {p.outbound?.map((o) => (
            <a key={o.label} className="top__link sign" href={o.href} target="_blank" rel="noreferrer">
              {o.label}
            </a>
          ))}
        </nav>
        <div className="top__right">
          {p.right}
          <Link to={p.book.scrollTo ? { pathname: p.book.to, hash: p.book.scrollTo } : p.book.to} state={p.book.scrollTo ? { scrollTo: p.book.scrollTo } : undefined} className="btn btn--sm top__book">
            {p.book.label}
          </Link>
          <button ref={burger} type="button" className={`burger ${open ? 'is-open' : ''}`} aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen((o) => !o)}>
            <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
            <span aria-hidden="true" />
            <span aria-hidden="true" />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div ref={sheet} id="site-menu" className="sheet g-board" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
            {p.status && (
              <p className="sheet__status">
                <span className={`dot ${p.status.open ? 'is-open' : ''}`} aria-hidden="true" /> {statusText(p.status)}
              </p>
            )}
            <nav className="sheet__nav" aria-label="Mobile">
              {[{ to: '/', label: 'Home' } as NavItem, ...p.nav, { to: p.book.to, label: p.book.label, hint: p.book.hint, scrollTo: p.book.scrollTo }].map((n, i) => (
                <motion.div key={n.label} initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 + i * 0.04, duration: 0.4 }}>
                  <Link to={n.scrollTo ? { pathname: n.to, hash: n.scrollTo } : n.to} state={n.scrollTo ? { scrollTo: n.scrollTo } : undefined} className="sheet__link" onClick={() => setOpen(false)}>
                    <span className="display">{n.label}</span>
                    {n.hint && <span className="sheet__hint">{n.hint}</span>}
                  </Link>
                </motion.div>
              ))}
              {[...(p.cross ?? []), ...(p.outbound ?? [])].map((o, i) => (
                <motion.div key={o.label} initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.26 + i * 0.04, duration: 0.4 }}>
                  <a className="sheet__link" href={o.href} {...(p.outbound?.includes(o) ? { target: '_blank', rel: 'noreferrer' } : {})}>
                    <span className="display">{o.label}</span>
                    {o.hint && <span className="sheet__hint">{o.hint}</span>}
                  </a>
                </motion.div>
              ))}
            </nav>
            {p.others && p.others.length > 0 && (
              <div className="sheet__others">
                {p.others.map((o) => (
                  <a key={o.href} className="sheet__other" href={o.href}>
                    <span className="sign">{o.label}</span>
                    <span>{o.hint}</span>
                  </a>
                ))}
              </div>
            )}
            <div className="sheet__info">
              {p.hours.map((r) => (
                <p key={r.days}>
                  <span>{r.days}</span>
                  <span>{r.hours}</span>
                </p>
              ))}
              <p className="sheet__addr">{p.address}</p>
              {p.sheetExtra}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
