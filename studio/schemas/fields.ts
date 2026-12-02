// Small building blocks shared by the schemas.
import { defineArrayMember, defineField } from '@sanity/types'
import photos from './photos.json'

export const SITES = [
  { title: 'Archie’s Herne Hill', value: 'herne-hill' },
  { title: 'Archie’s Archway', value: 'archway' },
  { title: 'Archie’s (main site)', value: 'hub' },
]

export const DAYS = [
  { title: 'Monday', value: 'monday' },
  { title: 'Tuesday', value: 'tuesday' },
  { title: 'Wednesday', value: 'wednesday' },
  { title: 'Thursday', value: 'thursday' },
  { title: 'Friday', value: 'friday' },
  { title: 'Saturday', value: 'saturday' },
  { title: 'Sunday', value: 'sunday' },
]

export const DIETS = [
  { title: 'v · vegetarian', value: 'v' },
  { title: 'vg · vegan', value: 'vg' },
  { title: 'gf · gluten free', value: 'gf' },
  { title: 'gf* · gluten free option available', value: 'gf*' },
  { title: 'v* · vegetarian option available', value: 'v*' },
]

/** the photographs already on the site, by what they show */
export const PHOTOS = (photos as string[]).map((p) => ({ title: p.replace(/^aw-/, 'Archway: ').replace(/-/g, ' '), value: p }))

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/
const DATE = /^\d{4}-\d{2}-\d{2}$/

/** a 24-hour time such as 17:30 */
export const time = (name: string, title: string, description?: string, required = true) =>
  defineField({
    name,
    title,
    type: 'string',
    description: description ?? '24-hour time, e.g. 09:00 or 17:30',
    placeholder: '09:00',
    validation: (r) => {
      const v = r.regex(TIME, { name: '24-hour time like 17:30' })
      return required ? v.required() : v
    },
  })

/** a date such as 2026-12-24 */
export const date = (name: string, title: string, description: string, required = false) =>
  defineField({
    name,
    title,
    type: 'date',
    description,
    options: { dateFormat: 'D MMMM YYYY' },
    validation: (r) => (required ? r.required() : r),
  })

/** a machine name used in links and anchors, e.g. "brunch" or "pork-belly-tacos" */
export const key = (name: string, title: string, description: string) =>
  defineField({
    name,
    title,
    type: 'string',
    description,
    validation: (r) => r.required().regex(/^[a-z0-9*-]+$/, { name: 'lower-case letters, numbers and dashes' }),
  })

export const text = (name: string, title: string, description?: string, required = false, rows = 0) =>
  defineField({
    name,
    title,
    type: rows ? 'text' : 'string',
    ...(rows ? { rows } : {}),
    description,
    validation: (r) => (required ? r.required() : r),
  })

export const strings = (name: string, title: string, description?: string) =>
  defineField({ name, title, type: 'array', description, of: [defineArrayMember({ type: 'string' })] })

export const site = defineField({
  name: 'site',
  title: 'Site',
  type: 'string',
  description: 'Which Archie’s this belongs to',
  options: { list: SITES, layout: 'radio', direction: 'horizontal' },
  validation: (r) => r.required(),
})

export const order = defineField({
  name: 'order',
  title: 'Order',
  type: 'number',
  description: 'Lower numbers come first',
  validation: (r) => r.required().integer().min(0),
})

export { DATE }
