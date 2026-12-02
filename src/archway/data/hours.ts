// Archway's opening hours: a daytime room, seven days a week.
// Times are minutes after midnight, London time.

import { buildSlots, type SlotRules } from '../../shared/booking'
import { openStatusFor, t, type DayHours, type LondonNow, type Milestone, type WeekHours } from '../../shared/time'

const WEEKDAY: DayHours = { open: t(8), close: t(16) }
const WEEKEND: DayHours = { open: t(9), close: t(16) }

export const HOURS: WeekHours = {
  0: WEEKEND, // Sun
  1: WEEKDAY,
  2: WEEKDAY,
  3: WEEKDAY,
  4: WEEKDAY,
  5: WEEKDAY,
  6: WEEKEND, // Sat
}

export const SERVICE = {
  lunchFrom: t(12), // "from twelve o'clock"
  brunchUntil: t(15), // "'til 3pm daily"
  kitchenCloses: t(15), // "kitchen closes an hour before closing"
} as const

export const HOURS_ROWS = [
  { days: 'Monday – Friday', short: 'Mon–Fri', hours: '8am – 4pm' },
  { days: 'Saturday & Sunday', short: 'Sat–Sun', hours: '9am – 4pm' },
] as const

const MILESTONES: Milestone[] = [{ at: SERVICE.lunchFrom, text: 'lunch' }]

export function openStatus(now: LondonNow) {
  return openStatusFor(HOURS, now, MILESTONES)
}

/** Morning until twelve, then lunch. */
export function partOfDay(now: LondonNow): 'morning' | 'lunch' {
  return now.mins >= SERVICE.lunchFrom && now.mins < HOURS[now.weekday].close ? 'lunch' : 'morning'
}

export const BOOKING = { maxOnlineParty: 8 } as const

export const SERVICE_LABEL: Record<string, string> = {
  morning: 'Morning',
  lunch: 'Lunch',
}

// Tables every half hour; the kitchen closes at 3pm, so the last table is 2:30pm.
export const SLOT_RULES: SlotRules = {
  hours: HOURS,
  step: 30,
  lastSeatingBeforeClose: 90,
  serviceAt: (mins) => (mins >= SERVICE.lunchFrom ? 'lunch' : 'morning'),
}

export function slotsFor(key: string, now: LondonNow) {
  return buildSlots(SLOT_RULES, key, now)
}
