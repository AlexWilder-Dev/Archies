import { breadcrumbs, menuSchema, restaurant } from '../shared/schema'
import { siteUrl } from '../shared/sites'
import { HOURS } from './data/hours'
import { MENUS } from './data/menu'
import { site } from './data/site'
import { PAGES } from './pages'

export const IMAGE = siteUrl('hub', 'og/archway.jpg')
export const IMAGE_ALT = 'Archie’s Archway on the corner of Highgate Hill, with yellow columns and green awnings'

export const RESTAURANT = () =>
  restaurant({
    site: 'archway',
    name: 'Archie’s Archway',
    description: 'A neighbourhood restaurant, plant shop and event space at 36 Highgate Hill, a few minutes from Archway station.',
    street: site.address.line1,
    postcode: site.address.postcode,
    telephone: site.tel,
    email: site.email,
    cuisine: ['Brunch', 'Breakfast', 'Coffee'],
    hours: HOURS,
    image: IMAGE,
    sameAs: [site.instagram, site.facebook],
  })

/** Structured data for an Archway page. */
export function jsonLdFor(path: string): object[] {
  const out: object[] = [RESTAURANT()]
  const meta = PAGES.find((p) => p.path === path)
  if (path !== '/' && meta) {
    const trail = [
      { name: 'Archie’s', url: siteUrl('hub') },
      { name: 'Archway', url: siteUrl('archway') },
    ]
    if (path.startsWith('/menu/') && path !== '/menu/') trail.push({ name: 'Menus', url: siteUrl('archway', 'menu/') })
    trail.push({ name: meta.title.split(' · ')[0], url: siteUrl('archway', path) })
    out.push(breadcrumbs(trail))
  }
  const tab = path.match(/^\/menu\/([a-z-]+)\/$/)?.[1]
  const menus = tab ? MENUS.filter((m) => m.id === tab) : path === '/menu/' ? MENUS : []
  for (const m of menus) out.push(menuSchema('archway', m, `menu/${m.id}/`))
  return out
}
