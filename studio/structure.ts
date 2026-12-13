// The Studio's sidebar: one folder per Archie's, with its content inside.
import type { StructureBuilder, StructureResolver } from 'sanity/structure'

type Site = 'herne-hill' | 'archway' | 'hub'

const list = (S: StructureBuilder, title: string, type: string, site: Site, ordering: string) =>
  S.listItem()
    .title(title)
    .schemaType(type)
    .child(
      S.documentTypeList(type)
        .title(title)
        .filter('_type == $type && site == $site')
        .params({ type, site })
        .defaultOrdering([{ field: ordering, direction: 'asc' }])
        .initialValueTemplates([S.initialValueTemplateItem(`${type}-${site}`)]),
    )

/** a site's Photos document: every photo on it, by page */
const photos = (S: StructureBuilder, site: Site, type: string) =>
  S.listItem().title('Photos').schemaType(type).child(S.document().schemaType(type).documentId(`photos-${site}`).title('Photos'))

const venue = (S: StructureBuilder, title: string, site: 'herne-hill' | 'archway', feasts: boolean) =>
  S.listItem()
    .title(title)
    .id(site)
    .child(
      S.list()
        .title(title)
        .items([
          S.listItem().title('Details, hours & private hire').schemaType('venue').child(S.document().schemaType('venue').documentId(`venue-${site}`).title(title)),
          photos(S, site, site === 'archway' ? 'photosArchway' : 'photosHerneHill'),
          list(S, 'Menus', 'menu', site, 'order'),
          ...(feasts ? [list(S, 'Feasting menus', 'feastMenu', site, 'order')] : []),
          list(S, 'Events', 'event', site, 'date'),
          list(S, 'Page titles & descriptions', 'page', site, 'order'),
        ]),
    )

export const structure: StructureResolver = (S) =>
  S.list()
    .title('Archie’s')
    .items([
      venue(S, 'Archie’s Herne Hill', 'herne-hill', true),
      venue(S, 'Archie’s Archway', 'archway', false),
      S.divider(),
      S.listItem()
        .title('Archie’s (main site)')
        .id('hub')
        .child(
          S.list()
            .title('Archie’s (main site)')
            .items([
              S.listItem().title('Announcement').schemaType('settings').child(S.document().schemaType('settings').documentId('settings-hub').title('Main site settings')),
              photos(S, 'hub', 'photosHub'),
              list(S, 'Page titles & descriptions', 'page', 'hub', 'order'),
            ]),
        ),
    ])
