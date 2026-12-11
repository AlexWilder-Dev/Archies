import DEFS from './photo-spots.json'
import UPLOADS from './media-uploads.json'
import { media, type PhotoName } from './media'

/*
 * Every photo on the sites sits in a named spot (the morning photo, the third
 * print on the wall…), listed in photo-spots.json with the photo and caption
 * it starts with. The content can put another photo in a spot: one already on
 * the site, or one uploaded in Sanity, which the build turns into the site's
 * own files (scripts/cms/uploads.mjs). So swapping a photo is a CMS edit.
 */

/** A photo in the content: one already on the site, by name, or one uploaded in Sanity. */
export type PhotoRef = string | { upload: string; alt: string; focus?: string }

/** What the content says about a spot; anything left out keeps the spot's own. */
export interface SpotValue {
  photo?: PhotoRef
  caption?: string
  /** which part of the photo to keep when it's cropped, e.g. "50% 30%" (across, down) */
  position?: string
}

export interface Spot {
  /** undefined: the spot has no photo (a board row without one, say) */
  name?: PhotoName
  caption: string
  position?: string
}

interface Def {
  site: string
  key: string
  page: string
  label: string
  photo: string | null
  caption?: string | null
  position?: string
}

export const SPOT_DEFS = DEFS as Def[]

/** An uploaded photo's name on the site: "up-" and the start of Sanity's id for it. */
export function uploadName(url: string) {
  const id = /\/([0-9a-f]{12,})-\d+x\d+\.[a-z]+/i.exec(url)?.[1] ?? url.replace(/[^a-z0-9]/gi, '').slice(-16)
  return `up-${id.slice(0, 16).toLowerCase()}`
}

/** The site's photo for a reference, if the build has made its files. */
export function photoName(ref: PhotoRef | null | undefined): PhotoName | undefined {
  if (!ref) return undefined
  const name = typeof ref === 'string' ? ref : uploadName(ref.upload)
  return name in media ? (name as PhotoName) : undefined
}

/** An uploaded photo's description for screen readers (the site's own photos have theirs in media.ts). */
export const uploadAlt = (name: string): string | undefined => (UPLOADS as Record<string, { alt?: string }>)[name]?.alt

/** Whether a site has a spot by that name (a menu added in the CMS has no photo spots of its own). */
export const hasSpot = (site: string, key: string) => SPOT_DEFS.some((d) => d.site === site && d.key === key)

/** A site's spots, with its content's changes: spot('home_wall_2') → photo, caption, crop.
    `caption` is the one to use when neither the content nor the spot has one. */
export function spotsFor(site: string, values: Record<string, SpotValue> | undefined) {
  return (key: string, caption = ''): Spot => {
    const def = SPOT_DEFS.find((d) => d.site === site && d.key === key)
    if (!def) throw new Error(`no photo spot ${site}/${key}`)
    const v = values?.[key]
    const own = photoName(v?.photo)
    // a photo the content names but the build couldn't make keeps the spot's own
    const name = own ?? photoName(def.photo)
    const changed = !!own && own !== def.photo
    const focus = v?.photo && typeof v.photo === 'object' ? v.photo.focus : undefined
    return {
      name,
      caption: v?.caption ?? def.caption ?? caption,
      // a new photo isn't cropped the way the old one was, unless the content says so
      position: v?.position ?? focus ?? (changed ? undefined : def.position),
    }
  }
}
