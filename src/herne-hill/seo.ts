import { BUILD_DAY, listedEvents } from '../shared/content'
import { breadcrumbs, eventSchema, menuSchema, restaurant } from '../shared/schema'
import { siteUrl } from '../shared/sites'
import { HOURS } from './data/hours'
import { MENUS } from './data/menu'
import { site } from './data/site'
import { CONTENT } from './data/content'
import { PAGES } from './pages'

export const IMAGE = siteUrl('hub', 'og/herne-hill.jpg')
export const IMAGE_ALT = 'Sharing plates of corn ribs and tacos at Archie’s Herne Hill, with the Archie’s logo'

export const RESTAURANT = () =>
  restaurant({
    site: 'herne-hill',
    name: 'Archie’s Herne Hill',
    description: 'All-day Latin American restaurant and cocktail bar on Railton Road, a minute from Herne Hill station, overlooking Brockwell Park.',
    street: site.address.line1,
    postcode: site.address.postcode,
    email: site.email,
    cuisine: ['Latin American', 'Brunch', 'Cocktails'],
    hours: HOURS,
    image: IMAGE,
    sameAs: [site.instagram, site.facebook],
    map: site.maps,
    menus: MENUS,
    order: site.orders ? 'order/' : undefined,
  })

/** Structured data for a Herne Hill page. */
export function jsonLdFor(path: string): object[] {
  const out: object[] = [RESTAURANT()]
  const meta = PAGES.find((p) => p.path === path)
  if (path !== '/' && meta) {
    const trail = [
      { name: 'Archie’s', url: siteUrl('hub') },
      { name: 'Herne Hill', url: siteUrl('herne-hill') },
    ]
    if (path.startsWith('/menu/') && path !== '/menu/') trail.push({ name: 'Menus', url: siteUrl('herne-hill', 'menu/') })
    trail.push({ name: meta.title.split(' · ')[0], url: siteUrl('herne-hill', path) })
    out.push(breadcrumbs(trail))
  }
  // upcoming events, for Google's event listings
  if (path === '/' || path === '/whats-on/') for (const e of listedEvents(CONTENT.events, BUILD_DAY)) out.push(eventSchema('herne-hill', { name: site.name, street: site.address.line1, postcode: site.address.postcode }, e, IMAGE))
  const tab = path.match(/^\/menu\/([a-z-]+)\/$/)?.[1]
  const menus = tab ? MENUS.filter((m) => m.id === tab) : path === '/menu/' ? MENUS : []
  for (const m of menus) if (m.id !== 'feasting') out.push(menuSchema('herne-hill', m, `menu/${m.id}/`))
  return out
}
