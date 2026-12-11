// The shape of the editable content for each Archie's site. The sites are
// built from content/*.json; with Sanity connected, `npm run content:pull`
// rewrites those files from the CMS before each build (see docs/CMS.md).

import type { FeastMenu, Menu } from './menu'
import type { PageMeta } from './page'
import type { PhotoRef, SpotValue } from './spots'
import { addDays, parseKey, t, type DayHours, type Weekday, type WeekHours } from './time'

export type DayName = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday'

export const DAY_ORDER: DayName[] = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
const WEEKDAY: Record<DayName, Weekday> = { sunday: 0, monday: 1, tuesday: 2, wednesday: 3, thursday: 4, friday: 5, saturday: 6 }

export interface OpeningDay {
  day: DayName
  /** "09:00" */
  open: string
  /** "22:00" */
  close: string
  closed?: boolean
  /** first table that can be booked, if later than opening, e.g. "10:00" */
  firstTable?: string
}

export interface Fact {
  label: string
  value: string
}

export interface FoodOption {
  id: string
  label: string
  detail: string
  /** only offered for these spaces / times of day (ids); empty means always */
  spaces?: string[]
  sittings?: string[]
}

export interface SpaceContent {
  id: string
  name: string
  where: string
  capacity: string
  availability: string
  blurb: string
  photo: PhotoRef
  seated: number
  standing?: number
  sittings: { id: string; label: string; days: DayName[] }[]
  details: Fact[]
}

export interface Announcement {
  text: string
  link?: string
  linkText?: string
  /** shown from and until these dates, "2026-12-20" */
  from?: string
  until?: string
}

export interface EventContent {
  id: string
  title: string
  /** "2026-12-12" */
  date: string
  /** "18:30" */
  start?: string
  end?: string
  price?: string
  description: string
  /** one of the site's photographs, or one uploaded in the CMS; the What's on page has its own otherwise */
  photo?: PhotoRef
  link?: string
  linkText?: string
  soldOut?: boolean
  /** 'weekly': on the same day every week, from `date` (the first one) until `until` (if given) */
  repeat?: 'weekly'
  /** a weekly event's last date, "2027-01-26" */
  until?: string
}

export interface VenueContent {
  name: string
  area: string
  tagline: string
  address: { street: string; locality: string; town: string; postcode: string }
  corner?: string
  nearby: string
  phone?: string
  email: string
  links: { instagram: string; instagramHandle: string; facebook: string; giftCards: string; maps: string; orders?: string; newsletter?: string; bookings?: string }
  hours: {
    days: OpeningDay[]
    note?: string
    lunchFrom: string
    dinner?: { from: string; until: string; days: DayName[] }
  }
  booking: { step: number; lastTableBeforeClose: number; maxOnlineParty: number; walkIn?: string }
  hire: {
    email: string
    contact: string
    subject: string
    spaceHint: string
    foodTitle: string
    foodHint: string
    occasions: string[]
    food: FoodOption[]
    spaces: SpaceContent[]
  }
  press?: { quote: string; source: string; context?: string }
  market?: { name: string; day: DayName; hours: string }
  doings?: string[]
}

export interface SiteContent {
  venue?: VenueContent
  menus?: { serviceNote: string; dietKey: string; list: Menu[] }
  feasts?: FeastMenu[]
  pages: PageMeta[]
  events: EventContent[]
  announcement?: Announcement | null
  /** the main site only: the company that runs both restaurants, for the privacy page */
  company?: { name?: string; number?: string; address?: string; ico?: string }
  /** photos (and captions) put in the site's photo spots, where they differ from the spot's own (photo-spots.json) */
  photos?: Record<string, SpotValue>
}

/* ---- helpers the sites use to turn content into working values ----- */

export const weekday = (d: DayName) => WEEKDAY[d]
export const dayOf = (w: Weekday) => DAY_ORDER.find((d) => WEEKDAY[d] === w)!

/** "17:30" → 1050 minutes after midnight */
export function mins(hhmm: string) {
  const [h, m] = hhmm.split(':').map(Number)
  return t(h, m || 0)
}

/** Opening hours as minutes, for the clock, booking and the open/closed line. */
export function weekHours(v: VenueContent): WeekHours {
  const late = new Set(v.hours.dinner?.days ?? [])
  const out = {} as WeekHours
  for (const d of v.hours.days) {
    const h: DayHours = d.closed ? { open: 0, close: 0 } : { open: mins(d.open), close: mins(d.close) }
    if (late.has(d.day)) h.late = true
    out[weekday(d.day)] = h
  }
  return out
}

const LONG: Record<DayName, string> = { monday: 'Monday', tuesday: 'Tuesday', wednesday: 'Wednesday', thursday: 'Thursday', friday: 'Friday', saturday: 'Saturday', sunday: 'Sunday' }
const SHORT: Record<DayName, string> = { monday: 'Mon', tuesday: 'Tue', wednesday: 'Wed', thursday: 'Thu', friday: 'Fri', saturday: 'Sat', sunday: 'Sun' }

/** Consecutive runs of days, Monday first, with Sunday joining Monday's run when both are in. */
function runs(days: DayName[]) {
  const on = DAY_ORDER.map((d) => days.includes(d))
  const out: DayName[][] = []
  let i = 0
  while (i < 7) {
    if (!on[i]) {
      i++
      continue
    }
    const run: DayName[] = []
    while (i < 7 && on[i]) run.push(DAY_ORDER[i++])
    out.push(run)
  }
  // a run ending on Sunday continues into a run starting on Monday
  if (out.length > 1 && out[out.length - 1][out[out.length - 1].length - 1] === 'sunday' && out[0][0] === 'monday') {
    const last = out.pop()!
    out[0] = [...last, ...out[0]]
  }
  return out
}

function runLabel(run: DayName[], names: Record<DayName, string>, dash: string) {
  if (run.length === 1) return names[run[0]]
  if (run.length === 2) return `${names[run[0]]} & ${names[run[1]]}`
  return `${names[run[0]]}${dash}${names[run[run.length - 1]]}`
}

const join = (parts: string[]) => (parts.length < 2 ? parts.join('') : `${parts.slice(0, -1).join(', ')} & ${parts[parts.length - 1]}`)

/** "Monday – Friday" / "Mon–Fri" for a set of days. */
export function daysLabel(days: DayName[], short = false) {
  if (days.length === 7) return short ? 'Mon–Sun' : 'Monday – Sunday'
  const r = runs(days)
  return join(r.map((x) => runLabel(x, short ? SHORT : LONG, short ? '–' : ' – ')))
}

/** "17:30" → "5:30pm" */
export const fmtClock = (hhmm: string) => {
  const m = mins(hhmm)
  const h = Math.floor(m / 60) % 24
  const mm = m % 60
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${h12}${mm ? `:${String(mm).padStart(2, '0')}` : ''}${h >= 12 ? 'pm' : 'am'}`
}

/** Rows for the hours table: days that share the same hours, earliest in the week first. */
export function hoursRows(v: VenueContent) {
  const late = new Set(v.hours.dinner?.days ?? [])
  const groups = new Map<string, DayName[]>()
  for (const d of DAY_ORDER) {
    const day = v.hours.days.find((x) => x.day === d)
    const key = !day || day.closed ? 'closed' : `${day.open}-${day.close}`
    groups.set(key, [...(groups.get(key) ?? []), d])
  }
  const rows = [...groups].map(([key, days]) => {
    const [open, close] = key.split('-')
    const first = runs(days)[0][0]
    return {
      days: daysLabel(days),
      short: daysLabel(days, true),
      hours: key === 'closed' ? 'Closed' : `${fmtClock(open)} – ${fmtClock(close)}`,
      late: days.some((d) => late.has(d)),
      order: DAY_ORDER.indexOf(first) + (first === 'sunday' && days.includes('monday') ? -7 : 0),
    }
  })
  return rows.sort((a, b) => a.order - b.order).map(({ order: _o, ...r }) => r)
}

/** Whether today's date is within an announcement's window. */
export function inWindow(a: { from?: string; until?: string }, todayKey: string) {
  return (!a.from || a.from <= todayKey) && (!a.until || todayKey <= a.until)
}

/** Events from today on, soonest first. */
/** An event's next date from `todayKey` on: its own date, or a weekly event's next one. None once it's over. */
export function nextDate(e: EventContent, todayKey: string): string | null {
  if (e.repeat !== 'weekly') return e.date >= todayKey ? e.date : null
  let d = e.date
  if (d < todayKey) {
    const a = parseKey(d)
    const b = parseKey(todayKey)
    const gap = (Date.UTC(b.y, b.m - 1, b.d) - Date.UTC(a.y, a.m - 1, a.d)) / 86400000
    d = addDays(d, Math.ceil(gap / 7) * 7)
  }
  return !e.until || d <= e.until ? d : null
}

/** Events from `todayKey` on, soonest first; a weekly event appears once, dated its next time. */
export function upcoming(events: EventContent[], todayKey: string) {
  return events
    .flatMap((e) => {
      const date = nextDate(e, todayKey)
      return date ? [{ ...e, date }] : []
    })
    .sort((a, b) => (a.date + (a.start ?? '')).localeCompare(b.date + (b.start ?? '')))
}

export { BUILD_DAY } from './build-day'

/** The upcoming events to describe to search engines as events: one-off nights like supper
    clubs. A weekly deal (Taco Tuesday) is a promotion, which Google's event listings exclude. */
export function listedEvents(events: EventContent[], todayKey: string) {
  return upcoming(events, todayKey).filter((e) => e.repeat !== 'weekly')
}

/* ---- phrases for copy, so every fact on a page comes from content ---- */

/** "Wednesday to Saturday" */
export const daysProse = (days: DayName[]) => daysLabel(days).replace(' – ', ' to ')

/** "5:30–9:30pm", "9am–4pm", "11am–2pm", "10am–12pm" */
export function timeRange(from: string, until: string) {
  const a = fmtClock(from)
  const b = fmtClock(until)
  return a.slice(-2) === b.slice(-2) ? `${a.slice(0, -2)}–${b}` : `${a}–${b}`
}

/** "35 seated or 100 standing", or "up to 20 seated" */
export function capacityText(seated: number, standing?: number) {
  return standing ? `${seated} seated or ${standing} standing` : `up to ${seated} seated`
}

/** What a prerendered page says before the visitor's clock is known: "Open every day from 9am". */
export function usualStatus(v: VenueContent) {
  const open = v.hours.days.filter((d) => !d.closed)
  const earliest = open.map((d) => d.open).sort()[0] ?? '09:00'
  // when the other days open later: "from 8am, 9am at weekends"
  const later = open.filter((d) => d.open !== earliest)
  const laterTimes = [...new Set(later.map((d) => d.open))]
  const weekend = later.length === 2 && later.every((d) => d.day === 'saturday' || d.day === 'sunday')
  let detail = `from ${fmtClock(earliest)}`
  if (laterTimes.length === 1) detail += `, ${fmtClock(laterTimes[0])} ${weekend ? 'at weekends' : `on ${daysProse(later.map((d) => d.day))}`}`
  else if (later.length) detail += ` ${daysProse(open.filter((d) => d.open === earliest).map((d) => d.day))}`
  return {
    open: false,
    label: open.length === 7 ? 'Open every day' : `Open ${daysLabel(open.map((d) => d.day))}`,
    detail,
  }
}

/** "10am on Sundays", for days where the first table is later than opening */
export function firstTableNote(v: VenueContent) {
  return v.hours.days
    .filter((d) => d.firstTable)
    .map((d) => `${fmtClock(d.firstTable!)} on ${daysLabel([d.day])}s`)
    .join(', ')
}

const WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten']
/** 2 → "Two" */
export const numberWord = (n: number) => WORDS[n] ?? String(n)
