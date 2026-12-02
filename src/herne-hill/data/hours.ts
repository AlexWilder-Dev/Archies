// Herne Hill's opening hours and service times, from the content file.
// Times are minutes after midnight, London time.

import { fmtClock, hoursRows, mins, weekday, weekHours } from '../../shared/content'
import { openStatusFor, type LondonNow, type Milestone, type Weekday } from '../../shared/time'
import { VENUE } from './content'

export { DAY_NAMES, DAY_SHORT, fmtTime } from '../../shared/time'
export type { Weekday, DayHours } from '../../shared/time'

const H = VENUE.hours
const dinner = H.dinner!

export const HOURS = weekHours(VENUE)

export const DINNER_DAYS: Weekday[] = dinner.days.map(weekday)

export const SERVICE = {
  lunchFrom: mins(H.lunchFrom),
  dinnerFrom: mins(dinner.from),
  dinnerUntil: mins(dinner.until),
  // the room switches to its evening state when dinner starts on late nights
  eveningFrom: mins(dinner.from),
} as const

/** first bookable table on each day, where it's later than opening */
export const FIRST_TABLE: Partial<Record<Weekday, number>> = Object.fromEntries(H.days.filter((d) => d.firstTable).map((d) => [weekday(d.day), mins(d.firstTable!)]))

export const BOOKING = VENUE.booking

// Display rows, in week order
export const HOURS_ROWS = hoursRows(VENUE)
export const HOURS_NOTE = H.note

/** "5:30pm", "9:30pm", "Wednesday – Saturday" for copy */
export const DINNER = { from: fmtClock(dinner.from), until: fmtClock(dinner.until), days: HOURS_ROWS.find((r) => r.late)?.days ?? '' }

const MILESTONES: Milestone[] = [
  { at: SERVICE.lunchFrom, text: 'lunch' },
  { at: SERVICE.dinnerFrom, text: 'dinner', days: DINNER_DAYS },
]

export function openStatus(now: LondonNow) {
  return openStatusFor(HOURS, now, MILESTONES)
}

/** Evening state: late nights from when dinner starts. */
export function isEvening(now: LondonNow) {
  return !!HOURS[now.weekday].late && now.mins >= SERVICE.eveningFrom
}
