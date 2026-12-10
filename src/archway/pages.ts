import type { PageMeta } from '../shared/page'
import { venuePages } from '../shared/site-pages'
import { CONTENT } from './data/content'

// Titles and descriptions come from the content file, so they can be edited in the CMS;
// a page the site needs but the content lacks is still built (src/shared/site-pages.ts)
export const PAGES: PageMeta[] = venuePages(CONTENT, 'Archie’s Archway', {
  title: "What's on · Archie's Archway",
  description: 'Supper clubs, pop-ups and parties at Archie’s Archway, 36 Highgate Hill, N19: dates, times, prices and tickets.',
})
