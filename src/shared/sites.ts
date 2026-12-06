// Where each Archie's site lives. The demo runs all three under one
// GitHub Pages site; for production each can move to its own domain or,
// better for search, stay as folders of one domain.

export type SiteId = 'hub' | 'herne-hill' | 'archway'

// import.meta.env exists in the Vite build; plain Node scripts get the defaults
const env: Record<string, string | undefined> = import.meta.env ?? {}
export const ORIGIN: string = env.VITE_ORIGIN || 'https://alexwilder-dev.github.io'
export const BASE: string = env.BASE_URL || '/Archies/' // e.g. /Archies/

/** Whether search engines may list the pages. The demo on github.io stays out of
    search results, so it never competes with the restaurants' own site; on any
    other domain the pages are listed. VITE_INDEX=true or false overrides it. */
export const INDEXABLE: boolean = env.VITE_INDEX ? env.VITE_INDEX === 'true' : !/\.github\.io$/.test(new URL(ORIGIN).host)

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
