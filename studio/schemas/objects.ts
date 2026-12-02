// The pieces documents are made of: menu sections and items, opening days,
// hire spaces and the announcement strip.
import { defineArrayMember, defineField, defineType } from '@sanity/types'
import { DAYS, DIETS, PHOTOS, date, key, strings, text, time } from './fields'

export const menuItem = defineType({
  name: 'menuItem',
  title: 'Dish or drink',
  type: 'object',
  fields: [
    text('name', 'Name', 'As printed on the menu', true),
    text('price', 'Price', 'As printed, e.g. 12.5 or 19 | 35. Leave empty if it has prices by size below.'),
    defineField({
      name: 'prices',
      title: 'Prices by size or glass',
      description: 'For a dish sold by weight (200g, 300g) or a wine by the glass and bottle. The wine lists use the section’s column headings, so leave the size empty there.',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'price',
          fields: [text('label', 'Size', 'e.g. 200g. Empty for a column such as 175ml'), text('price', 'Price', 'Empty if not sold this way')],
          preview: { select: { title: 'price', subtitle: 'label' } },
        }),
      ],
    }),
    text('note', 'Tasting note', 'Printed in italics before the description, e.g. “Served over ice.”', false, 2),
    text('desc', 'Description', undefined, false, 3),
    defineField({ name: 'descItalic', title: 'Description in italics', type: 'boolean', initialValue: false }),
    defineField({
      name: 'diet',
      title: 'Dietary marks',
      description: 'Shown after the description and used by the vegetarian, vegan and gluten free filters',
      type: 'array',
      of: [defineArrayMember({ type: 'string' })],
      options: { list: DIETS, layout: 'grid' },
    }),
    strings('extras', 'Add-ons', 'Printed in italics below, e.g. “+ grilled Iberian chorizo 4”'),
    key('id', 'Item ID', 'Used by the home page boards to find this dish, e.g. pork-belly-tacos. Keep it if you rename the dish.'),
  ],
  preview: {
    select: { title: 'name', price: 'price', diet: 'diet' },
    prepare: ({ title, price, diet }: { title?: string; price?: string; diet?: string[] }) => ({ title, subtitle: [price, diet?.length ? `(${diet.join(', ')})` : ''].filter(Boolean).join(' ') }),
  },
})

export const menuSection = defineType({
  name: 'menuSection',
  title: 'Section',
  type: 'object',
  fields: [
    text('title', 'Heading', 'e.g. Sides. Leave empty for a section with no heading.'),
    text('note', 'Note under the heading', 'e.g. (serves 5-6)'),
    strings('columns', 'Price columns', 'For wine and beer, e.g. 175ml and Bottle'),
    defineField({ name: 'items', title: 'Dishes and drinks', type: 'array', of: [defineArrayMember({ type: 'menuItem' })], validation: (r) => r.required().min(1) }),
    strings('footer', 'Lines after the section', 'Printed in italics, e.g. “*Naked bowl option (no wrap)”'),
    key('id', 'Section ID', 'Used for links to this section, e.g. sides'),
  ],
  preview: {
    select: { title: 'title', note: 'note', items: 'items' },
    prepare: ({ title, note, items }: { title?: string; note?: string; items?: unknown[] }) => ({ title: title || note || 'Untitled section', subtitle: `${items?.length ?? 0} items` }),
  },
})

export const feastDish = defineType({
  name: 'feastDish',
  title: 'Dish',
  type: 'object',
  fields: [
    text('name', 'Name', undefined, true),
    text('desc', 'Description'),
    defineField({ name: 'diet', title: 'Dietary marks', type: 'array', of: [defineArrayMember({ type: 'string' })], options: { list: DIETS, layout: 'grid' } }),
    key('id', 'Dish ID', 'e.g. f1-pollo'),
  ],
  preview: { select: { title: 'name', subtitle: 'desc' } },
})

export const openingDay = defineType({
  name: 'openingDay',
  title: 'Day',
  type: 'object',
  fields: [
    defineField({ name: 'day', title: 'Day', type: 'string', options: { list: DAYS }, validation: (r) => r.required() }),
    defineField({ name: 'closed', title: 'Closed all day', type: 'boolean', initialValue: false }),
    time('open', 'Opens'),
    time('close', 'Closes'),
    time('firstTable', 'First table', 'Optional. The earliest table that can be booked, if later than opening, e.g. 10:00 on Sundays', false),
  ],
  preview: {
    select: { day: 'day', open: 'open', close: 'close', closed: 'closed', first: 'firstTable' },
    prepare: ({ day, open, close, closed, first }: Record<string, string | boolean | undefined>) => ({
      title: String(day ?? '').replace(/^./, (c) => c.toUpperCase()),
      subtitle: closed ? 'Closed' : `${open} – ${close}${first ? ` · first table ${first}` : ''}`,
    }),
  },
})

export const fact = defineType({
  name: 'fact',
  title: 'Detail',
  type: 'object',
  fields: [text('label', 'Label', 'e.g. Where', true), text('value', 'Text', undefined, true)],
  preview: { select: { title: 'label', subtitle: 'value' } },
})

export const hireSpace = defineType({
  name: 'hireSpace',
  title: 'Space for hire',
  type: 'object',
  fields: [
    text('name', 'Name', 'e.g. The Private Dining Room', true),
    text('where', 'Where', 'e.g. First floor', true),
    text('capacity', 'Capacity, in words', 'e.g. Seats up to 20', true),
    text('availability', 'Availability, in words', 'e.g. Tuesday – Sunday, for brunch, lunch or dinner', true),
    text('blurb', 'Description', undefined, true, 3),
    defineField({ name: 'photo', title: 'Photo', type: 'string', options: { list: PHOTOS }, validation: (r) => r.required() }),
    defineField({ name: 'seated', title: 'Seated guests (most)', type: 'number', validation: (r) => r.required().integer().min(1) }),
    defineField({ name: 'standing', title: 'Standing guests (most)', description: 'Leave empty if it’s seated only', type: 'number', validation: (r) => r.integer().min(1) }),
    defineField({
      name: 'sittings',
      title: 'Times of day it can be hired',
      description: 'Offered as choices in the enquiry, with the days for each',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'sitting',
          fields: [
            text('label', 'Name', 'e.g. Dinner, or Evening hire', true),
            defineField({ name: 'days', title: 'Days', type: 'array', of: [defineArrayMember({ type: 'string' })], options: { list: DAYS, layout: 'grid' }, validation: (r) => r.required().min(1) }),
            key('id', 'ID', 'e.g. dinner'),
          ],
          preview: { select: { title: 'label', days: 'days' }, prepare: ({ title, days }: { title?: string; days?: string[] }) => ({ title, subtitle: days?.join(', ') }) },
        }),
      ],
      validation: (r) => r.required().min(1),
    }),
    defineField({ name: 'details', title: 'Details', description: 'The list beside the photo. Guests are added from the numbers above.', type: 'array', of: [defineArrayMember({ type: 'fact' })] }),
    key('id', 'Space ID', 'Used for links to this space, e.g. pdr'),
  ],
  preview: { select: { title: 'name', subtitle: 'capacity' } },
})

export const foodOption = defineType({
  name: 'foodOption',
  title: 'Food choice',
  type: 'object',
  fields: [
    text('label', 'Name', 'e.g. Brunch', true),
    text('detail', 'Detail', 'e.g. From the brunch menu', true),
    strings('spaces', 'Only for these spaces', 'Space IDs. Empty means all spaces.'),
    strings('sittings', 'Only for these times of day', 'Time-of-day IDs, e.g. brunch. Empty means any.'),
    key('id', 'ID', 'e.g. brunch'),
  ],
  preview: { select: { title: 'label', subtitle: 'detail' } },
})

export const announcement = defineType({
  name: 'announcement',
  title: 'Announcement',
  type: 'object',
  description: 'A strip along the top of every page, e.g. Christmas opening hours. Leave the text empty to show nothing.',
  fields: [
    text('text', 'Text', 'One short sentence, e.g. “Open 9am–4pm on Christmas Eve, closed Christmas Day.”'),
    text('linkText', 'Link text', 'Optional, e.g. Book now'),
    text('link', 'Link', 'Optional. A full address (https://…) or a page on this site such as /book/'),
    date('from', 'Show from', 'Optional. First day to show it'),
    date('until', 'Show until', 'Optional. Last day to show it'),
  ],
})
