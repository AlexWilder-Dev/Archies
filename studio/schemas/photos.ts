// Photos: the photo field used everywhere (pick one of the site's photos, or
// upload one), and a Photos document per site with every spot on it, by page.
import { defineField, defineType } from '@sanity/types'
import { PHOTOS } from './fields'
import { PhotoInput } from './PhotoInput'
import spots from './photo-spots.json'

export const sitePhoto = defineType({
  name: 'sitePhoto',
  title: 'Photo',
  type: 'object',
  description: 'Pick one of the site’s photos, or upload a new one. An upload is used when there is one.',
  options: { collapsible: false },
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
    // chosen from the pictures PhotoInput shows
    defineField({ name: 'existing', title: 'One of the site’s photos', type: 'string', options: { list: PHOTOS }, hidden: true }),
  ],
})

type Spot = { site: string; key: string; page: string; label: string; caption?: string | null }

const PAGES: Record<string, string> = { home: 'Home page', menus: 'Menu pages', hire: 'Private hire page', whatson: 'What’s on page' }

/** the document types holding each site's photo spots, and their ids */
export const PHOTO_DOCS = { 'herne-hill': 'photosHerneHill', archway: 'photosArchway', hub: 'photosHub' } as const

/** one site's photos: every spot on it, with a tab per page */
function photosDoc(site: keyof typeof PHOTO_DOCS, title: string) {
  const mine = (spots as Spot[]).filter((s) => s.site === site)
  const pages = Object.entries(PAGES).filter(([page]) => mine.some((s) => s.page === page))
  return defineType({
    name: PHOTO_DOCS[site],
    title: 'Photos',
    type: 'document',
    ...(pages.length > 1 ? { groups: pages.map(([name, t], i) => ({ name, title: t, ...(i === 0 ? { default: true } : {}) })) } : {}),
    fields: mine.map((s) =>
      defineField({
        name: s.key,
        title: s.label,
        type: 'object',
        ...(pages.length > 1 ? { group: s.page } : {}),
        options: { collapsible: false },
        fields: [
          defineField({ name: 'photo', title: 'Photo', type: 'sitePhoto', options: { collapsible: false } }),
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
    preview: { prepare: () => ({ title: `Photos · ${title}` }) },
  })
}

export const photosHerneHill = photosDoc('herne-hill', 'Herne Hill')
export const photosArchway = photosDoc('archway', 'Archway')
export const photosHub = photosDoc('hub', 'Main site')
