import type { SiteContent } from './content'
import type { PageMeta } from './page'
import { withWhatsOn } from './whats-on-page'

/** A restaurant's pages, from the content file, with every page the site needs made
    sure of: one for each menu, and the fixed ones. A page the CMS has no entry for
    (a new menu, or one deleted by mistake) still gets built, with a plain title, and
    one left over for a menu that's gone isn't. */
export function venuePages(c: SiteContent, name: string, whatsOn: Omit<PageMeta, 'path'>): PageMeta[] {
  const menus = c.menus?.list ?? []
  const ids = new Set(menus.map((m) => m.id))
  const kept = c.pages
    .filter((p) => {
      const tab = /^\/menu\/([^/]+)\/$/.exec(p.path)?.[1]
      return !tab || ids.has(tab)
    })
  const where = c.venue ? `${c.venue.address.street}, ${c.venue.address.postcode}` : ''
  const needed: PageMeta[] = [
    { path: '/', title: name, description: `${name}: ${c.venue?.tagline ?? ''}. ${where}.` },
    { path: '/menu/', title: `Menus · ${name}`, description: `The menus at ${name}, ${where}.` },
    ...menus.map((m) => ({ path: `/menu/${m.id}/`, title: `${m.title} · ${name}`, description: `${m.title} at ${name}, ${where}.` })),
    { path: '/private-hire/', title: `Private hire · ${name}`, description: `Private hire at ${name}, ${where}.` },
    { path: '/book/', title: `Book a table · ${name}`, description: `Book a table at ${name}, ${where}.` },
    ...(c.venue?.links.orders ? [{ path: '/order/', title: `Order for pickup · ${name}`, description: `Order from ${name} online and collect from ${where}.` }] : []),
  ]
  const have = new Set(kept.map((p) => p.path))
  const all = [...kept, ...needed.filter((p) => !have.has(p.path))]
    // /menu/ opens on the first menu, so that menu's own page is the one search engines list
    .map((p) => (p.path === '/menu/' && menus[0] ? { ...p, canonical: `/menu/${menus[0].id}/`, hidden: true } : p))
  return withWhatsOn(all, c.events, whatsOn)
}

/** The main site's pages, with its fixed ones made sure of. */
export function hubPages(c: SiteContent): PageMeta[] {
  const needed: PageMeta[] = [
    { path: '/', title: 'Archie’s · Herne Hill and Archway, London', description: 'Archie’s: two neighbourhood restaurants in London, in Herne Hill and Archway.' },
    { path: '/careers/', title: 'Careers · Archie’s', description: 'Working at Archie’s, in Herne Hill and Archway.' },
    { path: '/privacy/', title: 'Privacy · Archie’s', description: 'How Archie’s uses your information.' },
  ]
  const have = new Set(c.pages.map((p) => p.path))
  return [...c.pages, ...needed.filter((p) => !have.has(p.path))]
}
