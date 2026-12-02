import { buildSlots, type SlotRules } from '../../shared/booking'
import type { LondonNow } from '../../shared/time'
import { BOOKING, FIRST_TABLE, HOURS, SERVICE } from '../data/hours'

export type Service = 'brunch' | 'lunch' | 'dinner'

export const SERVICE_LABEL: Record<Service, string> = {
  brunch: 'Brunch',
  lunch: 'Lunch',
  dinner: 'Dinner',
}

export const SLOT_RULES: SlotRules = {
  hours: HOURS,
  step: BOOKING.step,
  lastSeatingBeforeClose: BOOKING.lastTableBeforeClose,
  serviceAt: (mins, h) => (mins >= SERVICE.dinnerFrom && h.late ? 'dinner' : mins >= SERVICE.lunchFrom ? 'lunch' : 'brunch'),
  skip: (mins, h, weekday) =>
    // e.g. brunch starts at 10am on Sundays
    mins < (FIRST_TABLE[weekday] ?? 0) ||
    // the kitchen turns over between lunch and dinner on late nights
    (!!h.late && mins > SERVICE.dinnerFrom - 60 && mins < SERVICE.dinnerFrom),
}

export function slotsFor(key: string, now: LondonNow) {
  return buildSlots(SLOT_RULES, key, now)
}
