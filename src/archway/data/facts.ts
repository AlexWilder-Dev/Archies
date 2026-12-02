// Phrases for Archway's copy, built from the content so a change in the
// CMS (hours, capacities) can't leave old figures on the page.

import { capacityText, usualStatus } from '../../shared/content'
import { VENUE } from './content'
import { ROOM } from './hire'
import { MENUS } from './menu'

export const SEATED = ROOM.limits.seated
export const STANDING = ROOM.limits.standing
/** "35 seated or 60 standing" */
export const SEATS = capacityText(SEATED, STANDING)
export const USUALLY = usualStatus(VENUE)

// lower-case the first letter, even after an opening quote
const lower = (s = '') => s.replace(/[A-Za-z]/, (c) => c.toLowerCase())
/** "‘til 3pm daily", "from twelve o’clock", from the menus' serving times */
export const BREAKFAST_SERVED = lower(MENUS.find((m) => m.id === 'breakfast')?.served.split(' · ')[0])
export const LUNCH_SERVED = lower(MENUS.find((m) => m.id === 'lunch')?.served.split(' · ')[0])
