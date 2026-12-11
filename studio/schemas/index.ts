import { event, feastMenu, menu, page, settings, venue } from './documents'
import { announcement, fact, feastDish, foodOption, hireSpace, menuItem, menuSection, openingDay } from './objects'
import { sitePhoto } from './photos'

export const schemaTypes = [venue, menu, feastMenu, event, page, settings, menuItem, menuSection, feastDish, openingDay, fact, hireSpace, foodOption, announcement, sitePhoto]

/** one of each per site: edited, never created or deleted */
export const SINGLETONS = ['venue', 'settings']
