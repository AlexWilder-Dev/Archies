// Photos: the photo field used everywhere (upload one, or pick one already on
// the site), and every photo spot on each site with its caption, by page.
import { defineField, defineType } from '@sanity/types'
import { PHOTOS } from './fields'
import { PhotoInput } from './PhotoInput'
import spots from './photo-spots.json'

export const sitePhoto = defineType({
  name: 'sitePhoto',
  title: 'Photo',
  type: 'object',
  description: 'Upload a photo, or pick one already on the site. An upload is used when there is one.',
  components: { input: PhotoInput },
  fields: [
    defineField({
      name: 'upload',
      title: 'Upload a photo',
      type: 'image',
      options: { hotspot: true },
      description: 'Large is best: at least 2000 pixels wide for a photo that fills the screen. Set the focus point on the part to keep when it’s cropped. It’s on the site a minute or two after publishing.',
    }),
    defineField({
      name: 'alt',
      title: 'What the photo shows',
      type: 'string',
      description: 'Read out to people using screen readers, e.g. “Huevos rancheros and a Bloody Mary in the sun”.',
      hidden: ({ parent }) => !(parent as { upload?: { asset?: unknown } } | undefined)?.upload?.asset,
      validation: (r) => r.custom((v, ctx) => ((ctx.parent as { upload?: { asset?: unknown } } | undefined)?.upload?.asset && !v ? 'Say what the photo shows' : true)),
    }),
    defineField({ name: 'existing', title: 'Or one already on the site', type: 'string', options: { list: PHOTOS } }),
  ],
})

type Spot = { site: string; key: string; page: string; label: string; caption?: string | null }

const PAGES: Record<string, string> = { home: 'Home page', menus: 'Menu pages', hire: 'Private hire page', whatson: 'What’s on page' }

/** a site's photo spots, as one field with a section per page */
export function spotsFor(site: string, name: string, options: { group?: string; hidden?: boolean } = {}) {
  const mine = (spots as Spot[]).filter((s) => s.site === site)
  return defineField({
    name,
    title: 'Photos',
    description: 'Every photo on the site, by page. Change one, publish, and the site shows it a minute or two later.',
    type: 'object',
    ...(options.group ? { group: options.group } : {}),
    // the restaurants share one kind of document: each shows only its own spots
    ...(options.hidden ? { hidden: ({ document }: { document?: Record<string, unknown> }) => document?.site !== site } : {}),
    fieldsets: Object.entries(PAGES)
      .filter(([page]) => mine.some((s) => s.page === page))
      .map(([page, title]) => ({ name: page, title, options: { collapsible: true, collapsed: true } })),
    fields: mine.map((s) =>
      defineField({
        name: s.key,
        title: s.label,
        type: 'object',
        fieldset: s.page,
        fields: [
          defineField({ name: 'photo', title: 'Photo', type: 'sitePhoto' }),
          ...('caption' in s ? [defineField({ name: 'caption', title: 'Caption', type: 'string', description: s.caption === null ? 'Leave empty for the usual one' : 'Optional' })] : []),
          defineField({
            name: 'position',
            title: 'Crop',
            type: 'string',
            description: 'Optional: which part to keep when the photo is cropped, across then down, e.g. 50% 30%. An uploaded photo uses its focus point instead.',
          }),
        ],
      }),
    ),
  })
}
