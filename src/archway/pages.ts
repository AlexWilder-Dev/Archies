import type { PageMeta } from '../shared/page'
import { withWhatsOn } from '../shared/whats-on-page'
import { CONTENT } from './data/content'

// Titles and descriptions come from the content file, so they can be edited in the CMS
export const PAGES: PageMeta[] = withWhatsOn(CONTENT.pages, CONTENT.events, {
  title: "What's on · Archie's Archway",
  description: 'Supper clubs, pop-ups and parties at Archie’s Archway, 36 Highgate Hill, N19: dates, times, prices and tickets.',
})
