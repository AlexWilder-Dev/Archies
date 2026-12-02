// Single source of truth for Herne Hill's opening hours and service times.
// Times are minutes after midnight, London time.

import { openStatusFor, t, type DayHours, type LondonNow, type Milestone, type WeekHours } from '../../shared/time'

export { DAY_NAMES, DAY_SHORT, fmtTime } from '../../shared/time'
export type { Weekday, DayHours } from '../../shared/time'

const EARLY: DayHours = { open: t(9), close: t(17), late: false }
const LATE: DayHours = { open: t(9), close: t(23), late: true }

export const HOURS: WeekHours = {
  0: EARLY, // Sun
  1: EARLY, // Mon
  2: EARLY, // Tue
  3: LATE, // Wed
  4: LATE, // Thu
  5: LATE, // Fri
  6: LATE, // Sat
}

export const SERVICE = {
  brunchFrom: t(9),
  lunchFrom: t(12),
  dinnerFrom: t(17, 30),
  // the room switches to its evening state when dinner starts on late nights
  eveningFrom: t(17, 30),
} as const

// Booking slots: every 30 minutes, last table 90 minutes before close.
export const BOOKING = {
  step: 30,
  lastSeatingBeforeClose: 90,
  maxOnlineParty: 8,
} as const

// Display rows, in the order people read them
export const HOURS_ROWS = [
  { days: 'Wednesday – Saturday', short: 'Wed–Sat', hours: '9am – 11pm', late: true },
  { days: 'Sunday, Monday & Tuesday', short: 'Sun–Tue', hours: '9am – 5pm', late: false },
] as const

export const SERVICE_ROWS = [
  { label: 'Brunch', from: 'from 9am' },
  { label: 'Lunch', from: 'from 12pm' },
  { label: 'Dinner', from: 'from 5:30pm, Wed–Sat' },
] as const

const MILESTONES: Milestone[] = [
  { at: SERVICE.lunchFrom, text: 'lunch' },
  { at: SERVICE.dinnerFrom, text: 'dinner', days: [3, 4, 5, 6] },
]

export function openStatus(now: LondonNow) {
  return openStatusFor(HOURS, now, MILESTONES)
}

/** Evening state: late nights from 5:30pm. */
export function isEvening(now: LondonNow) {
  return !!HOURS[now.weekday].late && now.mins >= SERVICE.eveningFrom
}
