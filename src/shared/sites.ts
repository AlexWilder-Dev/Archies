// Where each Archie's site lives. The demo runs all three under one
// GitHub Pages site; for production each can move to its own domain or,
// better for search, stay as folders of one domain.

export type SiteId = 'hub' | 'herne-hill' | 'archway'

// Set by the build from SITE_URL and SITE_INDEX (vite.config.ts); plain Node scripts get the demo's
declare const __SITE_ORIGIN__: string | undefined
declare const __SITE_INDEX__: boolean | undefined
const env: Record<string, string | undefined> = import.meta.env ?? {}
export const ORIGIN: string = typeof __SITE_ORIGIN__ === 'string' ? __SITE_ORIGIN__ : 'https://alexwilder-dev.github.io'
export const BASE: string = env.BASE_URL || '/Archies/' // e.g. /Archies/

/** Whether search engines may list the pages: only a build made with SITE_INDEX=true, for
    the restaurants' own domain. Everything else (the github.io demo, previews of changes)
    stays out of search results, so it never competes with the real site. */
export const INDEXABLE: boolean = typeof __SITE_INDEX__ === 'boolean' ? __SITE_INDEX__ : false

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

/** React Router basename for a site. It keeps the trailing slash, so links to a
 *  site's home page read /herne-hill/ (the address search engines are given)
 *  rather than /herne-hill, which the server would have to redirect. */
export function basename(id: SiteId) {
  return sitePath(id)
}
