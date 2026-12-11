import { siteUrl } from '../../shared/sites'
import { VENUE } from './content'

export const SITE_URL = siteUrl('archway')

const a = VENUE.address

export const site = {
  name: VENUE.name,
  tagline: VENUE.tagline,
  address: {
    line1: a.street,
    town: a.town,
    postcode: a.postcode,
    oneLine: `${a.street}, ${a.town} ${a.postcode}`,
    twoLines: [a.street, `${a.locality}, ${a.town} ${a.postcode}`] as [string, string],
  },
  corner: VENUE.corner ?? '',
  nearby: VENUE.nearby,
  // shown with non-breaking spaces, so the number never wraps across lines
  phone: (VENUE.phone ?? '').replace(/ /g, '\u00a0'),
  // 0203 601 3830 → +442036013830
  tel: (VENUE.phone ?? '').replace(/\s/g, '').replace(/^0/, '+44'),
  email: VENUE.email,
  hireEmail: VENUE.hire.email,
  hireContact: VENUE.hire.contact,
  hireSubject: VENUE.hire.subject,
  instagram: VENUE.links.instagram,
  instagramHandle: VENUE.links.instagramHandle,
  facebook: VENUE.links.facebook,
  giftCards: VENUE.links.giftCards,
  orders: VENUE.links.orders ?? '',
  newsletter: VENUE.links.newsletter,
  bookings: VENUE.links.bookings,
  maps: VENUE.links.maps,
  // their own words, from the home page
  doings: VENUE.doings ?? [],
}

export const hireMailto = `mailto:${site.hireEmail}?subject=${encodeURIComponent(site.hireSubject)}`
