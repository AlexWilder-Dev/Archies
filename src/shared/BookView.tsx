import { AnimatePresence, m as motion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { buildSlots, groupSlots, type SlotRules } from './booking'
import { useLive, useNow } from './clock'
import { arrowKeys, smooth, useRoving, useStepFocus } from './a11y'
import { AMono } from './Marks'
import { DAY_SHORT, addDays, fmtTime, formatKey, londonNow, monthShort, parseKey, type DayHours } from './time'

const DAYS_AHEAD = 28
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export interface BookingConfig {
  venue: string
  /** a g-* class for the page */
  ground: string
  lede: string
  walkIn?: string
  rules: SlotRules
  serviceLabel: Record<string, string>
  maxOnlineParty: number
  address: string
  nearby: string
  maps: string
  hireEmail: string
  /** booking by email, for visitors without JavaScript */
  email: string
  hours: readonly { days: string; hours: string }[]
  hireHref: string
  bigParty: string
  /** "till 11" on the date strip */
  dayTill: (h: DayHours) => string
  lateLegend?: string
  chargeNote?: string
  menuHref: (service?: string) => string
  refPrefix: string
  uid: string
}

interface Details {
  name: string
  email: string
  phone: string
  notes: string
}

export function BookView({ c }: { c: BookingConfig }) {
  const now = useNow()
  const live = useLive()
  const [params] = useSearchParams()
  const want = params.get('service')
  const slotsFor = (key: string) => buildSlots(c.rules, key, now)

  const days = useMemo(() => Array.from({ length: DAYS_AHEAD }, (_, i) => addDays(now.key, i)), [now.key])
  const firstDateFor = (svc: string | null) => days.find((k) => slotsFor(k).some((s) => !s.past && (!svc || s.service === svc))) ?? days[1]

  const [size, setSize] = useState<number | 'big'>(2)
  const [date, setDate] = useState(() => firstDateFor(want))
  const [time, setTime] = useState<number | null>(null)
  const [stage, setStage] = useState<'pick' | 'details' | 'done'>('pick')
  const [d, setD] = useState<Details>({ name: '', email: '', phone: '', notes: '' })
  const [touched, setTouched] = useState(false)
  const [gone, setGone] = useState(false)
  const top = useRef<HTMLDivElement>(null)
  const strip = useRef<HTMLDivElement>(null)

  const slots = useMemo(() => buildSlots(c.rules, date, now), [c.rules, date, now])
  const groups = groupSlots(slots)
  const available = slots.some((s) => !s.past)

  // keep the selected day in view on the strip (sideways only, never the page)
  useEffect(() => {
    const el = strip.current
    const on = el?.querySelector<HTMLElement>('[aria-checked="true"]')
    if (el && on) el.scrollTo({ left: on.offsetLeft - (el.clientWidth - on.offsetWidth) / 2, behavior: smooth() })
  }, [date])

  // left open past midnight: move on from a day that has gone. A booking already made
  // stays as it was; one being filled in goes back to choosing, never to another day.
  useEffect(() => {
    if (date >= now.key || stage === 'done') return
    setDate(firstDateFor(want))
    if (stage === 'details') {
      setTime(null)
      setGone(true)
      toStage('pick')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now.key])

  // while choosing, a time that has just passed is dropped
  useEffect(() => {
    if (stage === 'pick' && time !== null && !slots.some((s) => s.mins === time && !s.past)) setTime(null)
  }, [slots, time, stage])

  const stillFree = time !== null && slots.some((s) => s.mins === time && !s.past)

  const ready = typeof size === 'number' && time !== null
  const detailsOk = d.name.trim().length > 1 && EMAIL.test(d.email.trim())

  const focus = useStepFocus()
  useRoving(top)

  const toStage = (st: typeof stage) => {
    focus.arm()
    setStage(st)
    window.setTimeout(() => top.current?.scrollIntoView({ behavior: smooth(), block: 'start' }), 40)
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!detailsOk) {
      setTouched(true)
      return
    }
    // the time can pass while the form is being filled in
    if (!stillFree) {
      setTime(null)
      setGone(true)
      toStage('pick')
      return
    }
    setGone(false)
    toStage('done')
  }

  const service = time !== null ? slots.find((s) => s.mins === time)?.service : undefined
  const ref = useMemo(() => `${c.refPrefix}-` + Math.random().toString(36).slice(2, 7).toUpperCase(), [stage === 'done'])

  return (
    <div className={`book page ${c.ground}`} ref={top}>
      <section className="book-hero">
        <div className="wrap book-hero__inner">
          <div>
            <p className="label">{c.venue}</p>
            <h1 className="display d-xl">Book a table</h1>
            <p className="lede">{c.lede}</p>
          </div>
          {c.walkIn && (
            <aside className="walkin" aria-label="Walk-ins">
              <p className="label">Walk-ins welcome</p>
              <p>{c.walkIn}</p>
            </aside>
          )}
        </div>
      </section>

      <div className="wrap book__grid">
        <div className="book__main">
          {!live ? (
            <Waiting c={c} />
          ) : (
          <AnimatePresence mode="wait">
            {stage === 'pick' && (
              <motion.div key="pick" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.35 }}>
                <fieldset className="book-step">
                  <legend className="book-step__legend" tabIndex={-1} ref={focus.ref}>
                    <span className="enq__n">01</span> How many of you?
                  </legend>
                  <div className="sizes" role="radiogroup" onKeyDown={arrowKeys} aria-label="Party size">
                    {Array.from({ length: c.maxOnlineParty }, (_, i) => i + 1).map((n) => (
                      <button key={n} type="button" role="radio" aria-checked={size === n} className="size" onClick={() => setSize(n)}>
                        {n}
                      </button>
                    ))}
                    <button type="button" role="radio" aria-checked={size === 'big'} className="size size--big" onClick={() => setSize('big')}>
                      {c.maxOnlineParty + 1}+
                    </button>
                  </div>
                  <AnimatePresence>
                    {size === 'big' && (
                      <motion.div className="bigparty" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                        <p>{c.bigParty}</p>
                        <div className="bigparty__ctas">
                          <Link to={c.hireHref} state={{ scrollTo: 'enquire' }} className="btn btn--sm">
                            Group &amp; private hire enquiry
                          </Link>
                          <a href={`mailto:${c.hireEmail}`} className="text-link">
                            {c.hireEmail}
                          </a>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </fieldset>

                <fieldset className="book-step" disabled={size === 'big'}>
                  <legend className="book-step__legend">
                    <span className="enq__n">02</span> Which day?
                  </legend>
                  <div className="days" ref={strip} role="radiogroup" onKeyDown={arrowKeys} aria-label="Date">
                    {days.map((k, i) => {
                      const p = parseKey(k)
                      const h = c.rules.hours[p.weekday]
                      const none = !slotsFor(k).some((s) => !s.past)
                      const closed = h.close <= h.open
                      return (
                        <button key={k} type="button" role="radio" aria-checked={k === date} className={`day ${h.late ? 'day--late' : ''}`} disabled={none} onClick={() => setDate(k)} aria-label={`${formatKey(k)}, ${closed ? 'closed' : `open until ${fmtTime(h.close)}${none ? ', fully past' : ''}`}`}>
                          <span className="day__dow">{i === 0 ? 'Today' : i === 1 ? 'Tmrw' : DAY_SHORT[p.weekday]}</span>
                          <span className="day__num">{p.d}</span>
                          <span className="day__mon">{monthShort(k)}</span>
                          <span className="day__till">{closed ? 'closed' : c.dayTill(h)}</span>
                        </button>
                      )
                    })}
                  </div>
                  {c.lateLegend && (
                    <p className="small muted days__legend">
                      <span className="days__swatch" /> {c.lateLegend}
                    </p>
                  )}
                </fieldset>

                <fieldset className="book-step" disabled={size === 'big'}>
                  <legend className="book-step__legend">
                    <span className="enq__n">03</span> What time?
                  </legend>
                  <p className="book-step__date">{formatKey(date)}</p>
                  {gone && (
                    <p className="enq__nudge" role="alert">
                      That time has just gone. Please choose another.
                    </p>
                  )}
                  {available ? (
                    <div className="slot-groups">
                      {groups.map((g) => (
                        <div key={g.service} className={`slot-group slot-group--${g.service}`}>
                          <p className="slot-group__label sign">{c.serviceLabel[g.service]}</p>
                          <div className="slots" role="radiogroup" onKeyDown={arrowKeys} aria-label={`${c.serviceLabel[g.service]} times`}>
                            {g.slots.map((s) => (
                              <button key={s.mins} type="button" role="radio" aria-checked={time === s.mins} className="slot" disabled={s.past} onClick={() => {
                                  setTime(s.mins)
                                  setGone(false)
                                }}>
                                {s.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="enq__nudge">No more tables today. Pick another day.</p>
                  )}
                </fieldset>

                <div className="book__go">
                  <button type="button" className="btn btn--block" disabled={!ready} onClick={() => toStage('details')}>
                    {ready ? `Continue · ${size} · ${DAY_SHORT[parseKey(date).weekday]} ${parseKey(date).d} ${monthShort(date)} · ${fmtTime(time!)}` : 'Choose a time'}
                  </button>
                </div>
              </motion.div>
            )}

            {stage === 'details' && (
              <motion.form key="details" onSubmit={submit} noValidate initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.35 }} className="book-step book-details">
                <button type="button" className="linkish book-back" onClick={() => toStage('pick')}>
                  ← Change table
                </button>
                <h2 className="display d-m" tabIndex={-1} ref={focus.ref}>
                  {size} {size === 1 ? 'person' : 'people'} · {formatKey(date)} · {time !== null && fmtTime(time)}
                </h2>
                <div className="form-grid">
                  <label className="field">
                    <span className="field__label">Name</span>
                    <input className="field__input" autoComplete="name" value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} aria-invalid={touched && d.name.trim().length < 2} />
                    {touched && d.name.trim().length < 2 && <span className="field__error">Please add your name.</span>}
                  </label>
                  <label className="field">
                    <span className="field__label">Email</span>
                    <input className="field__input" type="email" inputMode="email" autoComplete="email" value={d.email} onChange={(e) => setD({ ...d, email: e.target.value })} aria-invalid={touched && !EMAIL.test(d.email.trim())} />
                    {touched && !EMAIL.test(d.email.trim()) && <span className="field__error">We’ll send your confirmation here.</span>}
                  </label>
                  <label className="field">
                    <span className="field__label">
                      Mobile <span className="field__hint">optional, in case we need to reach you</span>
                    </span>
                    <input className="field__input" type="tel" inputMode="tel" autoComplete="tel" value={d.phone} onChange={(e) => setD({ ...d, phone: e.target.value })} />
                  </label>
                  <label className="field">
                    <span className="field__label">
                      Anything we should know? <span className="field__hint">allergies, a birthday</span>
                    </span>
                    <input className="field__input" value={d.notes} onChange={(e) => setD({ ...d, notes: e.target.value })} />
                  </label>
                </div>
                {c.chargeNote && <p className="small muted">{c.chargeNote}</p>}
                <button type="submit" className="btn btn--block">
                  Confirm booking
                </button>
              </motion.form>
            )}

            {stage === 'done' && time !== null && typeof size === 'number' && (
              <Confirmation
                key="done"
                c={c}
                size={size}
                date={date}
                time={time}
                service={service}
                name={d.name}
                email={d.email}
                bookingRef={ref}
                headingRef={focus.ref}
                onAgain={() => {
                  setTime(null)
                  toStage('pick')
                }}
              />
            )}
          </AnimatePresence>
          )}
        </div>

        <aside className="book__aside" aria-label="Your table">
          <div className="ticket arch g-paper">
            <AMono />
            <p className="label ticket__title">Your table</p>
            <dl className="ticket__rows">
              <div>
                <dt>Guests</dt>
                <dd>{size === 'big' ? `${c.maxOnlineParty + 1}+` : size}</dd>
              </div>
              <div>
                <dt>Day</dt>
                <dd>{live ? formatKey(date) : '—'}</dd>
              </div>
              <div>
                <dt>Time</dt>
                <dd>{time !== null ? `${fmtTime(time)}${service ? ` · ${c.serviceLabel[service]}` : ''}` : '—'}</dd>
              </div>
            </dl>
            <p className="ticket__where">
              {c.address}
              <br />
              {c.nearby}
            </p>
          </div>
        </aside>
      </div>
    </div>
  )
}

/** London wall-clock time on a date, as a UTC iCalendar stamp (20261203T193000Z). */
/** Before the page knows today's date: the hours, and a way to book without JavaScript. */
function Waiting({ c }: { c: BookingConfig }) {
  return (
    <div className="book-step book-wait">
      <p className="book-step__legend">Choose a day and a time</p>
      <ul className="findus__rows findus__rows--hours">
        {c.hours.map((r) => (
          <li key={r.days}>
            <span>{r.days}</span>
            <span>{r.hours}</span>
          </li>
        ))}
      </ul>
      <noscript>
        <p>
          Booking online needs JavaScript. Email{' '}
          <a className="text-link" href={`mailto:${c.email}`}>
            {c.email}
          </a>{' '}
          and we’ll find you a table.
        </p>
      </noscript>
    </div>
  )
}

function icsUtc(key: string, mins: number) {
  const { y, m, d } = parseKey(key)
  const wall = Date.UTC(y, m - 1, d, Math.floor(mins / 60), mins % 60)
  // how far London is ahead of UTC at that moment (0 in winter, 60 in summer)
  const seen = londonNow(new Date(wall))
  const ahead = (Date.UTC(seen.y, seen.m - 1, seen.d) - Date.UTC(y, m - 1, d)) / 60000 + seen.mins - mins
  return stamp(new Date(wall - ahead * 60000))
}

const stamp = (dt: Date) => dt.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')

function Confirmation({ c, size, date, time, service, name, email, bookingRef, headingRef, onAgain }: { c: BookingConfig; size: number; date: string; time: number; service?: string; name: string; email: string; bookingRef: string; headingRef: (el: HTMLElement | null) => void; onAgain: () => void }) {
  const [ics, setIcs] = useState<string>()
  useEffect(() => {
    const body = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      `PRODID:-//${c.uid}//Booking//EN`,
      'BEGIN:VEVENT',
      `UID:${bookingRef}@${c.uid}`,
      `DTSTAMP:${stamp(new Date())}`,
      `DTSTART:${icsUtc(date, time)}`,
      `DTEND:${icsUtc(date, time + 90)}`,
      `SUMMARY:${c.venue.replace(/’/g, "'")} · table for ${size}`,
      `LOCATION:${c.address.replace(/,/g, '\\,')}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n')
    const href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' }))
    setIcs(href)
    return () => URL.revokeObjectURL(href)
  }, [bookingRef, date, time, size, c])

  return (
    <motion.div className="confirm" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.45 }}>
      <div className="confirm__card arch g-paper">
        <AMono />
        <p className="label">See you soon{name ? `, ${name.split(' ')[0]}` : ''}</p>
        <h2 className="print confirm__title" tabIndex={-1} ref={headingRef}>
          Table for {size}, {formatKey(date)} at {fmtTime(time)}.
        </h2>
        <p className="muted">
          {service ? `${c.serviceLabel[service]} at ${c.venue}. ` : ''}Your confirmation goes to {email}. Reference <strong>{bookingRef}</strong>.
        </p>
        <p className="small muted">This is a demo: no booking has been made and nothing has been sent.</p>
        <div className="confirm__ctas">
          <a className="btn btn--ink" href={ics} download={`${c.uid}.ics`} aria-disabled={!ics}>
            Add to calendar
          </a>
          <a className="link" href={c.maps} target="_blank" rel="noreferrer">
            Directions
          </a>
          <Link className="link" to={c.menuHref(service)}>
            Look at the menu
          </Link>
        </div>
        <button type="button" className="linkish" onClick={onAgain}>
          Make another booking
        </button>
      </div>
    </motion.div>
  )
}
