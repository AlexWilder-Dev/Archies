// The main site's editable content, from content/hub.json (or Sanity, see docs/CMS.md)
import data from '../../content/hub.json'
import type { SiteContent } from '../shared/content'

export const CONTENT = data as unknown as SiteContent
