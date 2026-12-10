// London time and opening hours, shared by every Archie's site.
// Times are minutes after midnight, London time.

export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6 // 0 = Sunday

export interface DayHours {
  open: number
  close: number
  late?: boolean // open into the evening
}

export type WeekHours = Record<Weekday, DayHours>

export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const
export const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const

export const t = (h: number, m = 0) => h * 60 + m

export function fmtTime(mins: number): string {
  const h = Math.floor(mins / 60) % 24
  const m = mins % 60
  const suffix = h >= 12 ? 'pm' : 'am'
  const h12 = h % 12 === 0 ? 12 : h % 12
  return m === 0 ? `${h12}${suffix}` : `${h12}:${String(m).padStart(2, '0')}${suffix}`
}

export interface LondonNow {
  y: number
  m: number // 1-12
  d: number
  weekday: Weekday
  mins: number
  key: string // YYYY-MM-DD
}

const fmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/London',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

export function londonNow(date = new Date()): LondonNow {
  const parts = Object.fromEntries(fmt.formatToParts(date).map((p) => [p.type, p.value]))
  const y = Number(parts.year)
  const m = Number(parts.month)
  const d = Number(parts.day)
  const mins = Number(parts.hour) * 60 + Number(parts.minute)
  return { y, m, d, mins, weekday: weekdayOf(y, m, d), key: dateKey(y, m, d) }
}

export function weekdayOf(y: number, m: number, d: number): Weekday {
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay() as Weekday
}

export function dateKey(y: number, m: number, d: number) {
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
}

export function parseKey(key: string) {
  const [y, m, d] = key.split('-').map(Number)
  return { y, m, d, weekday: weekdayOf(y, m, d) }
}

export function addDays(key: string, n: number) {
  const { y, m, d } = parseKey(key)
  const dt = new Date(Date.UTC(y, m - 1, d + n))
  return dateKey(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate())
}

const longDate = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })
const shortMonth = new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' })
const monthYear = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })

export function formatKey(key: string) {
  const { y, m, d } = parseKey(key)
  return longDate.format(new Date(Date.UTC(y, m - 1, d)))
}
export function monthShort(key: string) {
  const { y, m, d } = parseKey(key)
  return shortMonth.format(new Date(Date.UTC(y, m - 1, d)))
}
export function monthTitle(y: number, m: number) {
  return monthYear.format(new Date(Date.UTC(y, m - 1, 1)))
}

export interface OpenStatus {
  open: boolean
  label: string
  detail: string
}

/** A milestone in the day worth mentioning while open, e.g. lunch from 12pm. */
export interface Milestone {
  at: number
  text: string
  days?: Weekday[]
}

export function openStatusFor(hours: WeekHours, now: LondonNow, milestones: Milestone[] = []): OpenStatus {
  const h = hours[now.weekday]
  if (now.mins >= h.open && now.mins < h.close) {
    const left = h.close - now.mins
    let detail = `until ${fmtTime(h.close)}`
    const next = milestones.filter((m) => m.at > now.mins && (!m.days || m.days.includes(now.weekday))).sort((a, b) => a.at - b.at)[0]
    if (next) detail = `${next.text} from ${fmtTime(next.at)}`
    if (left <= 45) detail = `closes at ${fmtTime(h.close)}`
    return { open: true, label: 'Open now', detail }
  }
  if (now.mins < h.open && h.close > h.open) {
    return { open: false, label: 'Opens today', detail: `at ${fmtTime(h.open)}` }
  }
  // the next day that opens at all, skipping any closed all day
  for (let ahead = 1; ahead <= 7; ahead++) {
    const w = ((now.weekday + ahead) % 7) as Weekday
    if (hours[w].close > hours[w].open) return { open: false, label: 'Closed now', detail: `opens ${ahead === 1 ? 'tomorrow' : DAY_NAMES[w]} ${fmtTime(hours[w].open)}` }
  }
  return { open: false, label: 'Closed now', detail: 'for now' }
}

/** "Open now until 11pm", "Open now · lunch from 12pm", "Opens today at 9am" */
export function statusText(s: OpenStatus) {
  return `${s.label}${/^(until|at|from) /.test(s.detail) ? ' ' : ' · '}${s.detail}`
}
