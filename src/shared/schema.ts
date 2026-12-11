// schema.org structured data, so search engines read each Archie's as a
// restaurant belonging to one group, with its hours, address and menus.

import type { Menu } from './menu'
import { src } from './media'
import { photoName, type PhotoRef } from './spots'
import { ORIGIN, siteUrl, type SiteId } from './sites'
import { DAY_NAMES, type WeekHours, type Weekday } from './time'

const hhmm = (mins: number) => `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`

const PLATFORMS = ['https://schema.org/DesktopWebPlatform', 'https://schema.org/MobileWebPlatform']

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
  /** Google Maps link */
  map?: string
  menus?: Menu[]
  /** a page on the site that takes orders for collection */
  order?: string
}

/** "£3–£49": the cheapest and dearest prices on the food and drink menus */
export function priceRange(menus: Menu[]) {
  const all = menus.flatMap((m) => m.sections.flatMap((s) => s.items.flatMap((i) => (i.price ? prices(i.price) : (i.prices ?? []).flatMap((p) => prices(p.price))))))
  const nums = all.map(Number).filter((n) => n >= 1)
  if (!nums.length) return undefined
  const fmt = (n: number) => `£${Number.isInteger(n) ? n : n.toFixed(2)}`
  return `${fmt(Math.min(...nums))}–${fmt(Math.max(...nums))}`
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
    ...(r.map ? { hasMap: r.map } : {}),
    ...(r.menus && priceRange(r.menus) ? { priceRange: priceRange(r.menus) } : {}),
    openingHoursSpecification: openingHours(r.hours),
    hasMenu: siteUrl(r.site, 'menu/'),
    acceptsReservations: true,
    currenciesAccepted: 'GBP',
    potentialAction: [
      {
        '@type': 'ReserveAction',
        target: { '@type': 'EntryPoint', urlTemplate: siteUrl(r.site, 'book/'), inLanguage: 'en-GB', actionPlatform: PLATFORMS },
        result: { '@type': 'FoodEstablishmentReservation', name: `A table at ${r.name}` },
      },
      ...(r.order
        ? [
            {
              '@type': 'OrderAction',
              target: { '@type': 'EntryPoint', urlTemplate: siteUrl(r.site, r.order), inLanguage: 'en-GB', actionPlatform: PLATFORMS },
              deliveryMethod: 'http://purl.org/goodrelations/v1#DeliveryModePickUp',
            },
          ]
        : []),
    ],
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

/** UTC offset for a London date, e.g. "+00:00" in winter and "+01:00" in summer */
function londonOffset(date: string, hhmm = '12:00') {
  const [y, m, d] = date.split('-').map(Number)
  const [h, mi] = hhmm.split(':').map(Number)
  const utc = Date.UTC(y, m - 1, d, h, mi)
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit' })
      .formatToParts(new Date(utc))
      .map((p) => [p.type, p.value]),
  )
  const shown = Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day), Number(parts.hour), Number(parts.minute))
  const ahead = Math.round((shown - utc) / 60000)
  return `${ahead < 0 ? '-' : '+'}${String(Math.floor(Math.abs(ahead) / 60)).padStart(2, '0')}:${String(Math.abs(ahead) % 60).padStart(2, '0')}`
}

const when = (date: string, hhmm?: string) => (hhmm ? `${date}T${hhmm}:00${londonOffset(date, hhmm)}` : date)
const nextDay = (date: string) => {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10)
}

export interface EventInput {
  id: string
  title: string
  date: string
  start?: string
  end?: string
  price?: string
  description: string
  photo?: PhotoRef
  link?: string
  soldOut?: boolean
  repeat?: 'weekly'
  until?: string
}

/** schema.org Event, so supper clubs can appear in Google's event listings */
export function eventSchema(site: SiteId, venue: { name: string; street: string; postcode: string }, e: EventInput, image: string) {
  // a ticket price only when the price line is one ("£45pp", "From £35"), never a deal like "All tacos £2.50"
  const ps = e.price && /^(from\s+)?£/i.test(e.price.trim()) ? prices(e.price) : []
  return {
    '@context': 'https://schema.org',
    '@type': 'Event',
    '@id': `${siteUrl(site)}#event-${e.id}`,
    name: e.title,
    url: siteUrl(site, 'whats-on/'),
    description: e.description,
    startDate: when(e.date, e.start),
    // an end before the start is after midnight
    ...(e.end ? { endDate: when(e.start && e.end < e.start ? nextDay(e.date) : e.date, e.end) } : {}),
    ...(e.repeat === 'weekly'
      ? {
          eventSchedule: {
            '@type': 'Schedule',
            repeatFrequency: 'P1W',
            byDay: `https://schema.org/${new Intl.DateTimeFormat('en-GB', { weekday: 'long', timeZone: 'UTC' }).format(new Date(`${e.date}T12:00:00Z`))}`,
            startDate: e.date,
            ...(e.until ? { endDate: e.until } : {}),
            ...(e.start ? { startTime: `${e.start}:00` } : {}),
            ...(e.end ? { endTime: `${e.end}:00` } : {}),
            scheduleTimezone: 'Europe/London',
          },
        }
      : {}),
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    // the event's own photo, or the restaurant's
    image: [photoName(e.photo) ? ORIGIN + src(photoName(e.photo)!, 1440) : image],
    location: {
      '@type': 'Restaurant',
      '@id': restaurantId(site),
      name: venue.name,
      address: { '@type': 'PostalAddress', streetAddress: venue.street, addressLocality: 'London', postalCode: venue.postcode, addressCountry: 'GB' },
    },
    organizer: { '@type': 'Organization', '@id': ORG_ID(), name: 'Archie’s', url: siteUrl('hub') },
    ...(ps.length || e.link
      ? {
          offers: {
            '@type': 'Offer',
            ...(ps.length ? { price: ps[0], priceCurrency: 'GBP' } : {}),
            url: e.link ?? siteUrl(site, 'whats-on/'),
            availability: e.soldOut ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock',
          },
        }
      : {}),
  }
}
