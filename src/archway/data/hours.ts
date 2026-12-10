// Archway's opening hours: a daytime room, from the content file.
// Times are minutes after midnight, London time.

import { buildSlots, type SlotRules } from '../../shared/booking'
import { fmtClock, hoursRows, mins, weekHours } from '../../shared/content'
import { fmtTime, openStatusFor, type LondonNow, type OpenStatus } from '../../shared/time'
import { VENUE } from './content'

export const HOURS = weekHours(VENUE)

export const SERVICE = {
  lunchFrom: mins(VENUE.hours.lunchFrom), // "from twelve o'clock"
} as const

export const HOURS_ROWS = hoursRows(VENUE)
export const HOURS_NOTE = VENUE.hours.note

/** "8:30am" on weekdays, for copy */
export const WEEKDAY_OPEN = fmtClock(VENUE.hours.days.find((d) => d.day === 'monday')?.open ?? '08:30')

/** the kitchen closes an hour before the doors (the hours' note says so) */
const KITCHEN_EARLY = 60

/** What's being served right now, as the menus have it: brunch all day while the kitchen's
    open, lunch as well from twelve; then just the café until closing. */
export function openStatus(now: LondonNow): OpenStatus {
  const s = openStatusFor(HOURS, now)
  const close = HOURS[now.weekday].close
  // closed, or closing within the hour: that's what matters
  if (!s.open || close - now.mins <= 45) return s
  const kitchen = close - KITCHEN_EARLY
  if (now.mins >= kitchen) return { open: true, label: 'Open now', detail: `until ${fmtTime(close)} · the kitchen’s closed` }
  if (now.mins >= SERVICE.lunchFrom) return { open: true, label: 'Open now', detail: `brunch and lunch until ${fmtTime(kitchen)}` }
  return { open: true, label: 'Open now', detail: `brunch now, lunch from ${fmtTime(SERVICE.lunchFrom)}` }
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
