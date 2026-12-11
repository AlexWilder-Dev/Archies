// The documents editors work with.
import { defineArrayMember, defineField, defineType } from '@sanity/types'
import { spotsFor } from './photos'
import { DAYS, PHOTOS, key, order, site, strings, text, time } from './fields'

const groups = [
  { name: 'basics', title: 'Name & contact', default: true },
  { name: 'hours', title: 'Opening hours' },
  { name: 'booking', title: 'Booking' },
  { name: 'hire', title: 'Private hire' },
  { name: 'more', title: 'More' },
  { name: 'photos', title: 'Photos' },
]

export const venue = defineType({
  name: 'venue',
  title: 'Restaurant',
  type: 'document',
  groups,
  fields: [
    { ...site, group: 'basics' },
    { ...text('name', 'Name', 'e.g. Archie’s Herne Hill', true), group: 'basics' },
    { ...text('area', 'Neighbourhood', 'e.g. Herne Hill', true), group: 'basics' },
    { ...text('tagline', 'Tagline', 'e.g. All-day Latin American dining', true), group: 'basics' },
    defineField({
      name: 'address',
      title: 'Address',
      type: 'object',
      group: 'basics',
      fields: [text('street', 'Street', 'e.g. 319–321 Railton Road', true), text('locality', 'Area', 'e.g. Herne Hill', true), text('town', 'Town', 'e.g. London', true), text('postcode', 'Postcode', undefined, true)],
    }),
    { ...text('corner', 'On the corner of', 'Optional, e.g. Waterlow Road'), group: 'basics' },
    { ...text('nearby', 'How to get here, in a line', 'e.g. A minute from Herne Hill station', true), group: 'basics' },
    { ...text('phone', 'Phone', 'Optional. As people should dial it, e.g. 0203 601 3830'), group: 'basics' },
    defineField({ name: 'email', title: 'Email', type: 'string', group: 'basics', validation: (r) => r.required().email() }),
    defineField({
      name: 'links',
      title: 'Links',
      type: 'object',
      group: 'basics',
      fields: [
        defineField({ name: 'instagram', title: 'Instagram', type: 'url', validation: (r) => r.required() }),
        text('instagramHandle', 'Instagram handle', 'e.g. @archies_hernehill', true),
        defineField({ name: 'facebook', title: 'Facebook', type: 'url', validation: (r) => r.required() }),
        defineField({ name: 'giftCards', title: 'Gift cards', type: 'url', validation: (r) => r.required() }),
        defineField({ name: 'maps', title: 'Directions (Google Maps)', type: 'url', validation: (r) => r.required() }),
        defineField({ name: 'orders', title: 'Order online', description: 'Optional', type: 'url' }),
        defineField({
          name: 'newsletter',
          title: 'Newsletter sign-up (Mailchimp)',
          description: 'Optional. In Mailchimp: Audience, Signup forms, Embedded form; copy the address in the form’s action, ending …list-manage.com/subscribe/post?u=…&id=…. Without it, the sign-up box is hidden.',
          type: 'url',
        }),
        defineField({
          name: 'bookings',
          title: 'Booking page (SevenRooms)',
          description: 'Optional. The restaurant’s SevenRooms booking page, e.g. https://www.sevenrooms.com/explore/archieshernehill/reservations/create/search/. The Book a table page shows it.',
          type: 'url',
        }),
      ],
    }),

    defineField({
      name: 'hours',
      title: 'Opening hours',
      type: 'object',
      group: 'hours',
      description: 'Every page, the open-now line, the booking times and Google’s listing are worked out from these.',
      fields: [
        defineField({
          name: 'days',
          title: 'Each day',
          type: 'array',
          of: [defineArrayMember({ type: 'openingDay' })],
          validation: (r) =>
            r.required().length(7).custom((days: { day?: string }[] | undefined) => {
              const seen = new Set((days ?? []).map((d) => d.day))
              return seen.size === 7 || 'Give each day of the week once'
            }),
        }),
        text('note', 'Note under the hours', 'Optional, e.g. The kitchen closes an hour before closing'),
        time('lunchFrom', 'Lunch from', 'When lunch starts, e.g. 12:00'),
        defineField({
          name: 'dinner',
          title: 'Dinner',
          type: 'object',
          description: 'Leave empty if there’s no dinner service. On these days the site switches to its evening look when dinner starts.',
          fields: [
            time('from', 'Dinner from', undefined, false),
            time('until', 'Last orders', undefined, false),
            defineField({ name: 'days', title: 'Days', type: 'array', of: [defineArrayMember({ type: 'string' })], options: { list: DAYS, layout: 'grid' } }),
          ],
        }),
      ],
    }),

    defineField({
      name: 'booking',
      title: 'Booking',
      type: 'object',
      group: 'booking',
      fields: [
        defineField({ name: 'step', title: 'Minutes between tables', type: 'number', initialValue: 30, validation: (r) => r.required().integer().min(15) }),
        defineField({ name: 'lastTableBeforeClose', title: 'Last table, minutes before closing', type: 'number', initialValue: 90, validation: (r) => r.required().integer().min(0) }),
        defineField({ name: 'maxOnlineParty', title: 'Largest party that can book online', type: 'number', initialValue: 8, validation: (r) => r.required().integer().min(1) }),
        text('walkIn', 'Walk-ins', 'Optional. Shown on the booking page', false, 2),
      ],
    }),

    defineField({
      name: 'hire',
      title: 'Private hire',
      type: 'object',
      group: 'hire',
      fields: [
        defineField({ name: 'email', title: 'Enquiries go to', type: 'string', validation: (r) => r.required().email() }),
        text('contact', 'Who reads them', 'First name, e.g. Josh', true),
        text('subject', 'Email subject', 'e.g. Hire Enquiry - Herne Hill', true),
        text('spaceHint', 'Hint when choosing a space', 'Optional'),
        text('foodTitle', 'Food question', 'e.g. What would you like to eat?', true),
        text('foodHint', 'Hint under the food question', undefined, true),
        strings('occasions', 'Occasions to choose from', 'Keep “Something else” last'),
        defineField({ name: 'food', title: 'Food choices', description: 'The feasting menus are added automatically', type: 'array', of: [defineArrayMember({ type: 'foodOption' })] }),
        defineField({ name: 'spaces', title: 'Spaces', type: 'array', of: [defineArrayMember({ type: 'hireSpace' })], validation: (r) => r.required().min(1) }),
      ],
    }),

    defineField({
      name: 'menuNotes',
      title: 'Menu notes',
      type: 'object',
      group: 'more',
      fields: [text('serviceNote', 'Service charge note', 'Printed at the foot of each menu. Optional.', false, 2), text('dietKey', 'Dietary key', 'e.g. v = vegetarian, vg = vegan…', true)],
    }),
    defineField({ name: 'announcement', title: 'Announcement', type: 'announcement', group: 'more' }),
    defineField({ name: 'press', title: 'Press quote', type: 'object', group: 'more', fields: [text('quote', 'Quote', 'Word for word, and short: it sits on a clipping on the home page'), text('source', 'Publication'), text('context', 'Where it appeared', 'Optional, follows the publication’s name')] }),
    defineField({
      name: 'market',
      title: 'Local market',
      type: 'object',
      group: 'more',
      fields: [text('name', 'Name'), defineField({ name: 'day', title: 'Day', type: 'string', options: { list: DAYS } }), text('hours', 'Hours', 'e.g. 10am–4pm')],
    }),
    { ...strings('doings', 'Things people come in for', 'Optional, e.g. Drink coffee, Read a book'), group: 'more' },
    spotsFor('herne-hill', 'photos_herne_hill', { group: 'photos', hidden: true }),
    spotsFor('archway', 'photos_archway', { group: 'photos', hidden: true }),
  ],
  preview: { select: { title: 'name', subtitle: 'nearby' } },
})

export const menu = defineType({
  name: 'menu',
  title: 'Menu',
  type: 'document',
  fields: [
    site,
    text('title', 'Title', 'e.g. Brunch', true),
    text('tab', 'Tab label', 'The short name on the menu tabs', true),
    text('served', 'When it’s served', 'e.g. Served from 12pm', true),
    defineField({ name: 'food', title: 'Food menu', description: 'Shows the vegetarian, vegan and gluten free filters', type: 'boolean', initialValue: true }),
    defineField({ name: 'feasts', title: 'This tab shows the feasting menus', description: 'Leave the sections empty: the feasting menus fill it', type: 'boolean', initialValue: false }),
    defineField({ name: 'sections', title: 'Sections', type: 'array', of: [defineArrayMember({ type: 'menuSection' })] }),
    key('id', 'Menu ID', 'The menu’s web address, e.g. brunch for /menu/brunch/'),
    order,
  ],
  orderings: [{ title: 'Order', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
  preview: { select: { title: 'title', subtitle: 'served' } },
})

export const feastMenu = defineType({
  name: 'feastMenu',
  title: 'Feasting menu',
  type: 'document',
  fields: [
    site,
    text('kicker', 'Above the title', 'e.g. Autumn'),
    text('title', 'Title', 'e.g. Feasting Menu 1', true),
    text('price', 'Price, as printed', 'e.g. £55pp', true),
    defineField({ name: 'pp', title: 'Price per person (£)', description: 'For the estimate in the hire enquiry', type: 'number', validation: (r) => r.required().min(0) }),
    defineField({ name: 'starters', title: 'To start', type: 'array', of: [defineArrayMember({ type: 'feastDish' })], validation: (r) => r.required().min(1) }),
    defineField({ name: 'mains', title: 'To follow', type: 'array', of: [defineArrayMember({ type: 'feastDish' })], validation: (r) => r.required().min(1) }),
    text('sidesLead', 'Before the sides', 'e.g. All served with a selection of sides:', true),
    strings('sides', 'Sides'),
    defineField({ name: 'dessert', title: 'To finish', type: 'array', of: [defineArrayMember({ type: 'feastDish' })] }),
    key('id', 'Menu ID', 'e.g. feast-1'),
    order,
  ],
  orderings: [{ title: 'Order', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
  preview: { select: { title: 'title', subtitle: 'price' } },
})

export const event = defineType({
  name: 'event',
  title: 'Event',
  type: 'document',
  description:
    'Supper clubs, pop-ups and parties. While there’s one coming up, the restaurant gets a What’s on page (with a link in the bar and footer), and the event shows there, on the home page and on the main site until its day has passed (a weekly one, until its last week). Listed for Google too.',
  fields: [
    site,
    text('title', 'Title', 'e.g. MariArchie’s Latin American supper club', true),
    defineField({ name: 'date', title: 'Date', type: 'date', options: { dateFormat: 'dddd D MMMM YYYY' }, validation: (r) => r.required() }),
    time('start', 'Starts', undefined, false),
    time('end', 'Ends', undefined, false),
    defineField({
      name: 'repeat',
      title: 'Repeats',
      type: 'string',
      description: 'Optional. For something on every week, like a Taco Tuesday: the date above is the first one, and it shows once, as “Every Tuesday”.',
      options: { list: [{ title: 'Every week, on the same day', value: 'weekly' }], layout: 'radio' },
    }),
    defineField({
      name: 'until',
      title: 'Until',
      type: 'date',
      description: 'Optional. The last week it runs; leave empty to keep it going.',
      options: { dateFormat: 'dddd D MMMM YYYY' },
      hidden: ({ parent }) => (parent as { repeat?: string } | undefined)?.repeat !== 'weekly',
    }),
    text('price', 'Price', 'Optional, e.g. £45pp'),
    text('description', 'Description', undefined, true, 3),
    defineField({
      name: 'photo',
      title: 'Photo',
      type: 'sitePhoto',
      description: 'Optional. The event’s poster on the What’s on page: upload one, or pick one of the restaurant’s. Without one, the page picks a photo of the room.',
    }),
    defineField({ name: 'link', title: 'Booking link', type: 'url', description: 'Optional' }),
    text('linkText', 'Link text', 'Optional, e.g. Book tickets'),
    defineField({ name: 'soldOut', title: 'Sold out', type: 'boolean', initialValue: false }),
  ],
  orderings: [{ title: 'Date', name: 'date', by: [{ field: 'date', direction: 'asc' }] }],
  preview: { select: { title: 'title', subtitle: 'date' } },
})

export const page = defineType({
  name: 'page',
  title: 'Page title & description',
  type: 'document',
  description: 'What Google and link previews show for each page.',
  fields: [
    site,
    defineField({ name: 'path', title: 'Page', type: 'string', description: 'The page’s address on its site, e.g. /menu/brunch/', readOnly: true, validation: (r) => r.required() }),
    defineField({ name: 'title', title: 'Title', type: 'string', description: 'About 50–60 characters', validation: (r) => r.required().max(70).warning('Google shows about 60 characters') }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      rows: 3,
      description: 'About 120–160 characters',
      validation: (r) => r.required().max(170).warning('Google shows about 160 characters'),
    }),
    order,
  ],
  orderings: [{ title: 'Order', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
  preview: { select: { title: 'path', subtitle: 'title' } },
})

export const settings = defineType({
  name: 'settings',
  title: 'Main site settings',
  type: 'document',
  fields: [
    site,
    defineField({ name: 'announcement', title: 'Announcement', type: 'announcement' }),
    defineField({
      name: 'company',
      title: 'Company',
      description: 'The company that runs both restaurants, named on the privacy page. Leave blank until known.',
      type: 'object',
      fields: [
        defineField({ name: 'name', title: 'Company name', description: 'e.g. Archie’s London Ltd', type: 'string' }),
        defineField({ name: 'number', title: 'Company number', description: 'Optional', type: 'string' }),
        defineField({ name: 'address', title: 'Registered address', description: 'On one line', type: 'string' }),
        defineField({ name: 'ico', title: 'ICO registration number', description: 'Optional, e.g. ZA123456', type: 'string' }),
      ],
    }),
    spotsFor('hub', 'photos_hub'),
  ],
  preview: { prepare: () => ({ title: 'Main site settings' }) },
})
