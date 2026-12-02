// Where each Archie's site lives. The demo runs all three under one
// GitHub Pages site; for production each can move to its own domain or,
// better for search, stay as folders of one domain.

export type SiteId = 'hub' | 'herne-hill' | 'archway'

export const ORIGIN: string = import.meta.env.VITE_ORIGIN || 'https://alexwilder-dev.github.io'
export const BASE: string = import.meta.env.BASE_URL // e.g. /Archies/

export const SITES: Record<SiteId, { name: string; folder: string }> = {
  hub: { name: 'Archie’s', folder: '' },
  'herne-hill': { name: 'Archie’s Herne Hill', folder: 'herne-hill/' },
  archway: { name: 'Archie’s Archway', folder: 'archway/' },
}

/** Path on this origin, e.g. /Archies/archway/menu/ */
export function sitePath(id: SiteId, sub = '') {
  return BASE + SITES[id].folder + sub.replace(/^\//, '')
}

/** Absolute URL, for canonical links, sitemaps and structured data. */
export function siteUrl(id: SiteId, sub = '') {
  return ORIGIN + sitePath(id, sub)
}

/** React Router basename for a site (no trailing slash). */
export function basename(id: SiteId) {
  return sitePath(id).replace(/\/$/, '')
}
