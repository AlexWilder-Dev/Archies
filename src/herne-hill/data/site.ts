import { siteUrl } from '../../shared/sites'
import { VENUE } from './content'

export const SITE_URL = siteUrl('herne-hill')

const a = VENUE.address

export const site = {
  name: VENUE.name,
  short: "Archie's",
  tagline: VENUE.tagline,
  address: {
    line1: a.street,
    town: a.town,
    postcode: a.postcode,
    oneLine: `${a.street}, ${a.town} ${a.postcode}`,
    twoLines: [a.street, `${a.locality}, ${a.town} ${a.postcode}`] as [string, string],
  },
  nearby: VENUE.nearby,
  email: VENUE.email,
  hireEmail: VENUE.hire.email,
  hireContact: VENUE.hire.contact,
  hireSubject: VENUE.hire.subject,
  instagram: VENUE.links.instagram,
  instagramHandle: VENUE.links.instagramHandle,
  facebook: VENUE.links.facebook,
  giftCards: VENUE.links.giftCards,
  newsletter: VENUE.links.newsletter,
  bookings: VENUE.links.bookings,
  orders: VENUE.links.orders ?? '',
  maps: VENUE.links.maps,
  press: VENUE.press!,
  market: VENUE.market!,
}

/** mailto: for a hire enquiry, with the subject line the restaurant asks for */
export const hireMailto = `mailto:${site.hireEmail}?subject=${encodeURIComponent(site.hireSubject)}`
