import { BUILD_DAY, upcoming, type EventContent } from './content'
import type { PageMeta } from './page'

const PATH = '/whats-on/'

/** A site's pages with What's on among them only while something's coming up, so the
    build only makes that page (and lists it for search engines) when there's an event.
    Its title and description come from the content file, or these if it has none. */
export function withWhatsOn(pages: PageMeta[], events: EventContent[], fallback: Omit<PageMeta, 'path'>): PageMeta[] {
  const rest = pages.filter((p) => p.path !== PATH)
  if (!upcoming(events, BUILD_DAY).length) return rest
  const page = pages.find((p) => p.path === PATH) ?? { path: PATH, ...fallback }
  // after private hire, as in the bar
  const at = rest.findIndex((p) => p.path === '/private-hire/')
  return at < 0 ? [...rest, page] : [...rest.slice(0, at + 1), page, ...rest.slice(at + 1)]
}
