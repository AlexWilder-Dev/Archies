import type { PageMeta } from '../shared/page'
import { withWhatsOn } from '../shared/whats-on-page'
import { CONTENT } from './data/content'

// Titles and descriptions come from the content file, so they can be edited in the CMS
export const PAGES: PageMeta[] = [
  ...withWhatsOn(CONTENT.pages, CONTENT.events, {
    title: "What's on · Archie's Herne Hill",
    description: 'Supper clubs, parties and nights out at Archie’s Herne Hill on Railton Road, by Brockwell Park: dates, times, prices and tickets.',
  }),
  {
    path: '/menu/lunch-dinner/',
    title: "Dinner menu · Archie's Herne Hill",
    description: 'The lunch and dinner menu is now two menus at Archie’s Herne Hill.',
    hidden: true,
    redirect: '/menu/dinner/',
  },
]
