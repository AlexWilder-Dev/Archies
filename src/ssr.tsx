// Server entry: renders every page of the three sites to HTML at build time.
import type { ComponentType } from 'react'
import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom/server'
import { App as ArchwayApp } from './archway/App'
import { PAGES as ARCHWAY_PAGES } from './archway/pages'
import * as archwaySeo from './archway/seo'
import { App as HerneHillApp } from './herne-hill/App'
import { PAGES as HERNE_HILL_PAGES } from './herne-hill/pages'
import * as herneHillSeo from './herne-hill/seo'
import { App as HubApp } from './hub/App'
import { PAGES as HUB_PAGES } from './hub/pages'
import * as hubSeo from './hub/seo'
import { DINNER_DAYS, SERVICE } from './herne-hill/data/hours'
import { HERO, HERO_SIZES } from './herne-hill/data/hero'
import { preloads } from './shared/media'
import { headTags } from './shared/head'
import { DAY_SHORT } from './shared/time'
import type { PageMeta } from './shared/page'
import { basename, sitePath, siteUrl, ORIGIN, BASE, INDEXABLE, SITES, type SiteId } from './shared/sites'

interface Site {
  id: SiteId
  App: ComponentType
  pages: PageMeta[]
  seo: { IMAGE: string; IMAGE_ALT: string; jsonLdFor: (path: string) => object[] }
}

const LIST: Site[] = [
  { id: 'hub', App: HubApp, pages: HUB_PAGES, seo: hubSeo },
  { id: 'herne-hill', App: HerneHillApp, pages: HERNE_HILL_PAGES, seo: herneHillSeo },
  { id: 'archway', App: ArchwayApp, pages: ARCHWAY_PAGES, seo: archwaySeo },
]

/** Herne Hill's evening rule, for the early script in its page template */
export { BUILD_DAY } from './shared/build-day'
export const evening = { days: DINNER_DAYS.map((d) => DAY_SHORT[d]), from: SERVICE.eveningFrom }

/** Herne Hill's home photograph for each time of day, for the same script to fetch early */
export const hero = { day: preloads(HERO.day.photo, HERO_SIZES, true), evening: preloads(HERO.evening.photo, HERO_SIZES, true) }

export const sites = LIST.map((s) => ({ id: s.id, folder: SITES[s.id].folder, pages: s.pages }))
export { ORIGIN, BASE, INDEXABLE }

export function render(id: SiteId, path: string) {
  const s = LIST.find((x) => x.id === id)!
  return renderToString(
    <StrictMode>
      <StaticRouter location={sitePath(id, path)} basename={basename(id)} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <s.App />
      </StaticRouter>
    </StrictMode>,
  )
}

export function head(id: SiteId, path: string) {
  const s = LIST.find((x) => x.id === id)!
  const m = s.pages.find((p) => p.path === path) ?? s.pages[0]
  return headTags({
    title: m.title,
    description: m.description,
    url: siteUrl(id, m.redirect ?? m.canonical ?? path),
    // same host, so the move works wherever the build is served
    redirectTo: m.redirect ? sitePath(id, m.redirect) : undefined,
    siteName: SITES[id].name.replace(/’/g, "'"),
    image: m.image ? siteUrl('hub', m.image) : s.seo.IMAGE,
    imageAlt: m.imageAlt ?? s.seo.IMAGE_ALT,
    jsonLd: s.seo.jsonLdFor(path),
  })
}

export function url(id: SiteId, path: string) {
  return siteUrl(id, path)
}
