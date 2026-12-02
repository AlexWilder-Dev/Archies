import { fmtTime, parseKey, type DayHours, type LondonNow, type WeekHours, type Weekday } from './time'

export interface Slot {
  mins: number
  label: string
  service: string
  past: boolean
}

export interface SlotRules {
  hours: WeekHours
  step: number
  lastSeatingBeforeClose: number
  serviceAt: (mins: number, day: DayHours) => string
  /** times not offered, e.g. while the kitchen turns over */
  skip?: (mins: number, day: DayHours, weekday: Weekday) => boolean
}

/** Table times for a date, built from the opening hours. */
export function buildSlots(rules: SlotRules, key: string, now: LondonNow): Slot[] {
  const { weekday } = parseKey(key)
  const h = rules.hours[weekday]
  const last = h.close - rules.lastSeatingBeforeClose
  const out: Slot[] = []
  for (let mins = h.open; mins <= last; mins += rules.step) {
    if (rules.skip?.(mins, h, weekday)) continue
    const past = key === now.key && mins <= now.mins + 15
    out.push({ mins, label: fmtTime(mins), service: rules.serviceAt(mins, h), past })
  }
  return out
}

export function groupSlots(slots: Slot[]) {
  const groups: { service: string; slots: Slot[] }[] = []
  for (const s of slots) {
    const g = groups.find((x) => x.service === s.service)
    if (g) g.slots.push(s)
    else groups.push({ service: s.service, slots: [s] })
  }
  return groups
}
