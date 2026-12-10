import { RESTAURANT as ARCHWAY } from '../archway/seo'
import { site as aw } from '../archway/data/site'
import { RESTAURANT as HERNE_HILL } from '../herne-hill/seo'
import { site as hh } from '../herne-hill/data/site'
import { CONTENT as AW_CONTENT } from '../archway/data/content'
import { CONTENT as HH_CONTENT } from '../herne-hill/data/content'
import { BUILD_DAY, listedEvents } from '../shared/content'
import { ORG_ID, breadcrumbs, eventSchema, restaurantId } from '../shared/schema'
import { siteUrl } from '../shared/sites'

export const IMAGE = siteUrl('hub', 'og/archies.jpg')
export const IMAGE_ALT = 'The two Archie’s shopfronts, on Railton Road in Herne Hill and Highgate Hill in Archway, with the Archie’s logo'

/** The group, its two restaurants, and the site that links them. */
export function jsonLdFor(path: string): object[] {
  const group = [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      '@id': ORG_ID(),
      name: 'Archie’s',
      url: siteUrl('hub'),
      logo: siteUrl('hub', 'icon-512.png'),
      email: hh.email,
      sameAs: [hh.instagram, hh.facebook, aw.instagram, aw.facebook],
      subOrganization: [{ '@id': restaurantId('herne-hill') }, { '@id': restaurantId('archway') }],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Archie’s',
      url: siteUrl('hub'),
      publisher: { '@id': ORG_ID() },
    },
  ]
  if (path === '/careers/') return [...group, breadcrumbs([{ name: 'Archie’s', url: siteUrl('hub') }, { name: 'Careers', url: siteUrl('hub', 'careers/') }])]
  if (path === '/privacy/') return [...group, breadcrumbs([{ name: 'Archie’s', url: siteUrl('hub') }, { name: 'Privacy', url: siteUrl('hub', 'privacy/') }])]
  return [
    ...group,
    HERNE_HILL(),
    ARCHWAY(),
    ...listedEvents(HH_CONTENT.events, BUILD_DAY).map((e) => eventSchema('herne-hill', { name: hh.name, street: hh.address.line1, postcode: hh.address.postcode }, e, IMAGE)),
    ...listedEvents(AW_CONTENT.events, BUILD_DAY).map((e) => eventSchema('archway', { name: aw.name, street: aw.address.line1, postcode: aw.address.postcode }, e, IMAGE)),
  ]
}
