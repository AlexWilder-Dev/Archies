import type { PageMeta } from '../shared/page'
import { hubPages } from '../shared/site-pages'
import { CONTENT } from './content'

// with its fixed pages made sure of, should the CMS lose one
export const PAGES: PageMeta[] = hubPages(CONTENT)
