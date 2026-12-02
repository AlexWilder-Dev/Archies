// Phrases for Herne Hill's copy, built from the content so a change in the
// CMS (hours, capacities, prices) can't leave old figures on the page.

import { DAY_ORDER, capacityText, daysProse, firstTableNote, fmtClock, timeRange, usualStatus } from '../../shared/content'
import { VENUE } from './content'
import { SPACES } from './hire'
import { FEASTS } from './menu'

const H = VENUE.hours
const dinner = H.dinner!

const bySize = [...SPACES].sort((a, b) => a.limits.seated - b.limits.seated)
/** the private dining room upstairs, and the whole building */
export const SMALL = bySize[0]
export const LARGE = bySize[bySize.length - 1]
export const seats = (s: (typeof SPACES)[number]) => capacityText(s.limits.seated, s.limits.standing)
/** "Tuesday to Sunday": the days a space can be hired */
export const hireDays = (id: string) => {
  const sp = VENUE.hire.spaces.find((x) => x.id === id)
  return daysProse(DAY_ORDER.filter((d) => sp?.sittings.some((x) => x.days.includes(d))))
}

export const OPEN_FROM = fmtClock(H.days.map((d) => d.open).sort()[0])
export const LATE_CLOSE = fmtClock(H.days.map((d) => d.close).sort().reverse()[0])
export const LUNCH_FROM = fmtClock(H.lunchFrom)
export const FIRST_TABLE_NOTE = firstTableNote(VENUE)

/** "Wednesday to Saturday" */
export const DINNER_DAYS_TEXT = daysProse(dinner.days)
export const DINNER_FROM = fmtClock(dinner.from)
/** "5:30–9:30pm" */
export const DINNER_TIMES = timeRange(dinner.from, dinner.until)

export const USUALLY = usualStatus(VENUE)

/** "£55pp and £65pp" */
export const FEAST_PRICES = FEASTS.map((f) => f.price).join(' and ')
export const FEAST_FROM = [...FEASTS].sort((a, b) => a.pp - b.pp)[0]?.price ?? ''
export const FEAST_COUNT = FEASTS.length
export const FEAST_SEASON = (FEASTS[0]?.kicker ?? '').toLowerCase()

/** the market along Railton Road */
export const MARKET = VENUE.market!
export const MARKET_DAYS = `${daysProse([MARKET.day])}s`
