// Archway's editable content, from content/archway.json (or Sanity, see docs/CMS.md)
import data from '../../../content/archway.json'
import type { SiteContent, VenueContent } from '../../shared/content'

export const CONTENT = data as unknown as SiteContent
export const VENUE = CONTENT.venue as VenueContent
