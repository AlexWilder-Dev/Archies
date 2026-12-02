import { buildSlots, type SlotRules } from '../../shared/booking'
import type { LondonNow } from '../../shared/time'
import { BOOKING, HOURS, SERVICE } from '../data/hours'

export type Service = 'brunch' | 'lunch' | 'dinner'

export const SERVICE_LABEL: Record<Service, string> = {
  brunch: 'Brunch',
  lunch: 'Lunch',
  dinner: 'Dinner',
}

export const SLOT_RULES: SlotRules = {
  hours: HOURS,
  step: BOOKING.step,
  lastSeatingBeforeClose: BOOKING.lastSeatingBeforeClose,
  serviceAt: (mins, h) => (mins >= SERVICE.dinnerFrom && h.late ? 'dinner' : mins >= SERVICE.lunchFrom ? 'lunch' : 'brunch'),
  skip: (mins, h, weekday) =>
    // brunch starts at 10am on Sundays
    (weekday === 0 && mins < 600) ||
    // the kitchen turns over between lunch and dinner on late nights
    (!!h.late && mins > SERVICE.dinnerFrom - 60 && mins < SERVICE.dinnerFrom),
}

export function slotsFor(key: string, now: LondonNow) {
  return buildSlots(SLOT_RULES, key, now)
}
