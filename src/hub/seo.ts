import { RESTAURANT as ARCHWAY } from '../archway/seo'
import { site as aw } from '../archway/data/site'
import { RESTAURANT as HERNE_HILL } from '../herne-hill/seo'
import { site as hh } from '../herne-hill/data/site'
import { ORG_ID, restaurantId } from '../shared/schema'
import { siteUrl } from '../shared/sites'

export const IMAGE = siteUrl('hub', 'og/archies.jpg')
export const IMAGE_ALT = 'The two Archie’s shopfronts, on Railton Road in Herne Hill and Highgate Hill in Archway, with the Archie’s logo'

/** The group, its two restaurants, and the site that links them. */
export function jsonLdFor(_path: string): object[] {
  return [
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
    HERNE_HILL(),
    ARCHWAY(),
  ]
}
