import type { PageMeta } from '../shared/page'
import { CONTENT } from './data/content'

// Titles and descriptions come from the content file, so they can be edited in the CMS
export const PAGES: PageMeta[] = [
  ...CONTENT.pages,
  {
    path: '/menu/lunch-dinner/',
    title: "Dinner menu · Archie's Herne Hill",
    description: 'The lunch and dinner menu is now two menus at Archie’s Herne Hill.',
    hidden: true,
    redirect: '/menu/dinner/',
  },
]
