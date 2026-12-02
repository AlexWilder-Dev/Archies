// Archway's opening hours: a daytime room, from the content file.
// Times are minutes after midnight, London time.

import { buildSlots, type SlotRules } from '../../shared/booking'
import { fmtClock, hoursRows, mins, weekHours } from '../../shared/content'
import { openStatusFor, type LondonNow, type Milestone } from '../../shared/time'
import { VENUE } from './content'

export const HOURS = weekHours(VENUE)

export const SERVICE = {
  lunchFrom: mins(VENUE.hours.lunchFrom), // "from twelve o'clock"
} as const

export const HOURS_ROWS = hoursRows(VENUE)
export const HOURS_NOTE = VENUE.hours.note

/** "8am" on weekdays, for copy */
export const WEEKDAY_OPEN = fmtClock(VENUE.hours.days.find((d) => d.day === 'monday')?.open ?? '08:00')

const MILESTONES: Milestone[] = [{ at: SERVICE.lunchFrom, text: 'lunch' }]

export function openStatus(now: LondonNow) {
  return openStatusFor(HOURS, now, MILESTONES)
}

/** Morning until lunch, then lunch. */
export function partOfDay(now: LondonNow): 'morning' | 'lunch' {
  return now.mins >= SERVICE.lunchFrom && now.mins < HOURS[now.weekday].close ? 'lunch' : 'morning'
}

export const BOOKING = VENUE.booking

export const SERVICE_LABEL: Record<string, string> = {
  morning: 'Morning',
  lunch: 'Lunch',
}

// Tables every half hour; the last table is an hour and a half before closing.
export const SLOT_RULES: SlotRules = {
  hours: HOURS,
  step: BOOKING.step,
  lastSeatingBeforeClose: BOOKING.lastTableBeforeClose,
  serviceAt: (m) => (m >= SERVICE.lunchFrom ? 'lunch' : 'morning'),
}

export function slotsFor(key: string, now: LondonNow) {
  return buildSlots(SLOT_RULES, key, now)
}
