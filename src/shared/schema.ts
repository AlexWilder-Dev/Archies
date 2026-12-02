// schema.org structured data, so search engines read each Archie's as a
// restaurant belonging to one group, with its hours, address and menus.

import type { Menu } from './menu'
import { siteUrl, type SiteId } from './sites'
import { DAY_NAMES, type WeekHours, type Weekday } from './time'

const hhmm = (mins: number) => `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`

export const ORG_ID = () => siteUrl('hub') + '#organization'
export const restaurantId = (site: SiteId) => siteUrl(site) + '#restaurant'

/** Opening hours grouped into runs of days that share the same times. */
export function openingHours(hours: WeekHours) {
  const groups = new Map<string, string[]>()
  for (const d of [1, 2, 3, 4, 5, 6, 0] as Weekday[]) {
    const h = hours[d]
    const k = `${hhmm(h.open)}-${hhmm(h.close)}`
    groups.set(k, [...(groups.get(k) ?? []), DAY_NAMES[d]])
  }
  return [...groups].map(([k, days]) => {
    const [opens, closes] = k.split('-')
    return { '@type': 'OpeningHoursSpecification', dayOfWeek: days, opens, closes }
  })
}

export interface RestaurantInput {
  site: SiteId
  name: string
  description: string
  street: string
  postcode: string
  telephone?: string
  email: string
  cuisine: string[]
  hours: WeekHours
  image: string
  sameAs: string[]
}

export function restaurant(r: RestaurantInput) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    '@id': restaurantId(r.site),
    name: r.name,
    description: r.description,
    url: siteUrl(r.site),
    image: [r.image],
    logo: siteUrl('hub', 'icon-512.png'),
    ...(r.telephone ? { telephone: r.telephone } : {}),
    email: r.email,
    address: { '@type': 'PostalAddress', streetAddress: r.street, addressLocality: 'London', postalCode: r.postcode, addressCountry: 'GB' },
    servesCuisine: r.cuisine,
    openingHoursSpecification: openingHours(r.hours),
    hasMenu: siteUrl(r.site, 'menu/'),
    acceptsReservations: true,
    sameAs: r.sameAs,
    parentOrganization: { '@id': ORG_ID() },
  }
}

/** The prices in a printed price, ignoring weights and sizes such as 200g, 125ml or 5%. */
export const prices = (s: string) =>
  (s.replace(/\d+(?:\.\d+)?\s*(?:g|ml|%)/gi, '').match(/\d+(?:\.\d+)?/g) ?? []).map((p) => (p.includes('.') ? p.replace(/\.(\d)$/, '.$10') : `${p}.00`))

/** A printed menu as schema.org Menu, sections and items with their prices. */
export function menuSchema(site: SiteId, m: Menu, path: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Menu',
    name: m.title,
    url: siteUrl(site, path),
    inLanguage: 'en-GB',
    hasMenuSection: m.sections
      .filter((s) => s.items.length)
      .map((s) => ({
        '@type': 'MenuSection',
        name: s.title ?? s.note ?? m.title,
        hasMenuItem: s.items.map((i) => {
          const ps = i.price ? prices(i.price) : (i.prices ?? []).flatMap((p) => prices(p.price))
          return {
            '@type': 'MenuItem',
            name: i.name,
            ...(i.desc || i.note ? { description: [i.note, i.desc].filter(Boolean).join(' ') } : {}),
            ...(ps.length ? { offers: ps.map((price) => ({ '@type': 'Offer', price, priceCurrency: 'GBP' })) } : {}),
          }
        }),
      })),
  }
}

export function breadcrumbs(trail: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.name, item: t.url })),
  }
}
