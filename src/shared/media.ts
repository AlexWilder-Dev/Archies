import manifest from './media-manifest.json'
// photos uploaded in the CMS, made by the build (scripts/cms/uploads.mjs)
import uploads from './media-uploads.json'

export type PhotoName = keyof typeof manifest

export const ALT: Record<PhotoName, string> = {
  'shopfront-railton-road': 'Archie’s on Railton Road at dusk: olive-green shopfront, orange awnings and warm light in the windows',
  'brunch-eggs-bloody-mary': 'Fried eggs over salsa and tortilla chips in a cast-iron pan, with a Bloody Mary behind',
  'banquette-candlelight': 'Candlelit tables against an olive-green banquette, with plants on the shelves above',
  'fried-calamari-charred-lemon': 'Crisp fried seafood with a charred lemon half, spring onion and chilli',
  'cocktail-tajin-pineapple': 'A Tajín-rimmed tequila cocktail with grilled pineapple and coriander',
  'choclitos-corn-ribs': 'Choclitos: fried corn ribs dusted with Tajín',
  'tacos-pickled-onion': 'Two tacos piled with slow-cooked meat, salsa and pickled red onion',
  'sharing-plates-spread': 'A table of sharing plates: corn ribs, tacos, fish and crisp fried bites',
  'steak-over-flames': 'A steak on the grill with flames rising through the bars',
  'eggs-green-red-salsa': 'Eggs in green and red salsa with black beans and crumbled cheese, on a woven mat',
  'party-table-dahlias': 'A long party table set with dahlias in glass bottles and wine glasses',
  'private-dining-room-mural': 'The first-floor private dining room: a colourful mural, fabric blinds and long tables laid for a party',
  'arched-roof-dining-room': 'The ground-floor room under the arched terracotta roof, with wicker lamps and the open kitchen',
  'fascia-awning': 'The Archie’s sign above the orange awning reading 319–321 Railton Rd',
  'arched-room-busy': 'The arched dining room downstairs, full of people, under woven pendant lamps',
  'brunch-table-burger-huevos': 'Brunch in the sun: huevos rancheros with a corn rib, a breakfast bun, a latte and a Bloody Mary',
  'fish-tacos-lime': 'Fish tacos with red cabbage and a creamy chipotle sauce, with wedges of lime',
  'feast-spread-overhead': 'A feast from above: steak, half a chicken, corn ribs and fries, tacos and sides on a sunny table',
  'aw-shopfront-yellow-columns': 'Archie’s Archway on the corner of Highgate Hill and Waterlow Road: yellow columns, green awnings and tables outside',
  'aw-dining-room-hanging-plants': 'The dining room at Archway: trailing plants in yellow pots hang over tables, with framed prints on white walls above a green dado',
  'aw-bar-chalkboards-plants': 'The counter at Archway, with chalkboard menus, cakes under glass domes and plants for sale in front of the green tiled bar',
  'aw-spritzes-on-the-bar': 'A row of Aperol spritzes on the bar under copper lamps',
  'aw-window-at-night': 'Looking in through the window at night: diners under the hanging plants',
  'aw-brunch-spread-overhead': 'A table of brunch from above: avocado toast, granola and berries, eggs and salads',
  'aw-burger-yellow-wall': 'A burger held up against a yellow wall',
  'aw-espresso-martini-yellow': 'A cocktail in a coupe held against a yellow wall',
  'aw-pink-drink-green-sill': 'A pink drink with ice on a green-painted window sill',
  'aw-salad-crispy-shallots': 'A salad topped with crispy shallots being dressed at the table',
  'aw-toast-avocado-poached-egg': 'Thick toast with avocado, sliced chilli and a poached egg',
  'aw-basque-cheesecake': 'A slice of burnt Basque cheesecake with strawberries and red coulis',
  'aw-sliced-steak': 'Sliced steak with crumbs and herbs',
  'aw-brunch-table-bloody-mary': 'Brunch for the table, with a Bloody Mary, eggs in a pan and avocado toast',
  'aw-dog-on-the-sofa': 'A black Scottish terrier on the sofa beside a mimosa',
  'aw-dog-plants-chalkboard': 'A terrier sitting by the plant shelves and a chalkboard asking guests to wait to be seated',
  'aw-spritz-pour': 'Prosecco poured into a row of spritzes along the bar',
  'aw-long-table-flowers': 'A long table set for a party, with flowers down the middle',
  'aw-toasting-dinner': 'Friends raising their glasses at a candlelit table',
  'aw-brunch-for-two-tea': 'Brunch for two from above, with a pot of tea, orange juice and a plant',
  'aw-dog-tea-outside': 'A black Scottish terrier at an outside table with tea and cakes',
  'aw-taco-night-candles': 'Tacos and a margarita by candlelight',
  'aw-shopfront-green-awning': 'Archie’s Archway from across the road: the green awning reads Coffee, Brunch, Cocktails, with the yellow door open and folding tables and chairs on the grass outside',
  'aw-shopfront-green-awning-tall': 'Archie’s Archway from across the road: the sign and green awning over the front window, with folding tables and chairs on the grass outside',
  'aw-window-by-day': 'The front window by day, its green shutters open on the dining room under the hanging plants',
  'aw-busy-dining-room': 'A busy lunchtime in the dining room: a waiter in an apron between the tables, framed prints on the wall',
  'aw-bar-black-and-white': 'In black and white: a guest at the bar laughing with the bartender, under the pendant lamps',
  'aw-bartender-shaking': 'In black and white: a bartender in an Archie’s T-shirt shaking a cocktail in front of the chalkboards',
  'aw-coffee-pastel-de-nata': 'A woman drinking a coffee by the yellow columns, with a pastel de nata on the table',
  'aw-pastel-de-nata': 'A hand setting down a pastel de nata on a white plate',
  'aw-french-toast-blackberry': 'French toast with blackberry compote, nut crumble, sliced apple and blackberry labneh',
  'aw-huevos-rancheros': 'Huevos rancheros: corn tortillas with a fried egg, pico de gallo, sour cream, smashed avocado and a charred corn rib',
  'aw-steak-and-eggs': 'Steak and eggs: sliced steak, two fried eggs, thick-cut chips, salad and a pot of chimichurri',
  'aw-steak-club-focaccia': 'The steak club sandwich in toasted focaccia, held together with a skewer',
  'aw-breakfast-burrito': 'A grilled breakfast burrito cut in half on a blue plate',
  'aw-full-english-burrito': 'The full English breakfast burrito cut in half, showing sausage, egg and pico de gallo',
  'aw-hec-bun': 'The HEC bun held in two hands: hash brown, fried egg and melted cheddar in brioche, the yolk running',
  'aw-lebanese-chicken-wrap': 'The Lebanese chicken wrap cut in half on a blue plate, with slaw and pickled chilli',
  'aw-avocado-toast': 'Avocado toast on sourdough with slow-roasted cherry tomatoes on the vine, radish, pumpkin seeds and pea shoots',
  'aw-matcha-latte': 'A matcha latte with a leaf drawn in the foam, from above',
  'aw-green-juice': 'A glass of clean green juice on a wooden table under the plants',
  'aw-brunch-spread-table': 'Brunch for the table: French toast, a salad, a burger, a breakfast plate and a green juice',
}

/** `xl`: the photo also comes 1920 and 2400px wide, for one that fills a big, sharp screen */
export const media = { ...manifest, ...uploads } as Record<PhotoName, { w: number; h: number; tone: string; xl?: boolean }>

const BASE: string = (import.meta.env ?? {}).BASE_URL || '/Archies/'

export type Width = 360 | 720 | 960 | 1440 | 1920 | 2400
const WIDTHS: Width[] = [360, 720, 960, 1440, 1920, 2400]

export type Format = 'avif' | 'webp'

export function src(name: PhotoName, w: Width = 1440, format: Format = 'webp') {
  return `${BASE}media/${name}-${w}.${format}`
}

/* A phone's screen is never wider than this. Past twice its width a photo
   looks no sharper, so phones stop at the 960 size and a 3x screen doesn't
   download the 1440 one. A photo that fills the screen is cropped to it and
   shown wider than the screen, so phones go up to the 1440 size for that. */
export const PHONE = '(max-width: 480px)'

/* Screens much taller than they are wide (a phone held upright, a tablet in
   portrait), where a wide photo filling the screen would show only its middle
   third, blown up. A photo can bring an upright crop of itself for them. */
export const TALL = '(max-aspect-ratio: 4/5)'

export interface Source {
  type: 'image/avif' | 'image/webp'
  media?: string
  srcSet: string
  /** this source's own `sizes`, where it differs from the photo's */
  sizes?: string
}

/** `sizes` for a photo cropped to fill the screen: the screen's width, or more
    where the screen is narrower than the photo's shape and the photo fills its height */
export function fillSizes(name: PhotoName) {
  const { w, h } = media[name]
  return `(max-aspect-ratio: ${w}/${h}) calc(100vh * ${(w / h).toFixed(3)}), 100vw`
}

/** A photo's <source>s, in the order the browser should try them: AVIF, then WebP for phones (the <img> carries the rest).
    `min` is the smallest file offered: 720, or 360 for a photo shown small whose `sizes` allows for any cropping.
    `fill`: the photo fills the screen (see fillSizes), and phones may have the 1440 size.
    `tall`: they're an upright crop's, for tall screens only, in both formats. */
export function sources(name: PhotoName, min: Width = 720, { tall = false, fill = false } = {}): Source[] {
  const cap = fill ? 1440 : 960
  const capped = media[name].w > cap
  const only = (q?: string) => (tall ? (q ? `${TALL} and ${q}` : TALL) : q)
  const sizes = fill ? { sizes: fillSizes(name) } : {}
  return [
    ...(capped ? [{ type: 'image/avif' as const, media: only(PHONE), srcSet: srcSet(name, 'avif', cap, min), ...sizes }] : []),
    { type: 'image/avif', media: only(), srcSet: srcSet(name, 'avif', Infinity, min), ...sizes },
    ...(capped ? [{ type: 'image/webp' as const, media: only(PHONE), srcSet: srcSet(name, 'webp', cap, min), ...sizes }] : []),
    ...(tall ? [{ type: 'image/webp' as const, media: TALL, srcSet: srcSet(name, 'webp', Infinity, min), ...sizes }] : []),
  ]
}

/** How wide a `sizes` slot has to ask for when a photo is cropped to fill a frame of `frame` (width / height):
    a wide photo in a tall frame shows only its middle, so the file must be wider than the frame. */
export function coverScale(name: PhotoName, frame: number) {
  return Math.max(1, media[name].w / media[name].h / frame)
}

/** `sizes` for a photo cropped to fill a frame, from each slot's width and the frame's shape there,
    e.g. [{ at: '(max-width: 900px)', w: '100vw', frame: 4 / 3.4 }, { w: '50vw', frame: 0.8 }] */
export function coverSizes(name: PhotoName, slots: { at?: string; w: string; frame: number }[]) {
  return slots
    .map(({ at, w, frame }) => {
      const k = coverScale(name, frame)
      const width = k > 1.02 ? `calc(${w} * ${k.toFixed(2)})` : w
      return at ? `${at} ${width}` : width
    })
    .join(', ')
}

/** The chalkboard's photo, and the arched windows into private hire (their shapes are in sections.css) */
export const BOARD_SLOTS = [{ at: '(max-width: 900px)', w: '100vw', frame: 4 / 3.4 }, { w: '50vw', frame: 0.8 }]
export const WINDOW_SLOTS = [{ at: '(max-width: 900px)', w: '80vw', frame: 0.7 }, { w: '300px', frame: 0.65 }]

/** The same choice as an early fetch: the AVIF the page will ask for, at each screen width. */
export function preloads(name: PhotoName, sizes: string, fill = false) {
  const avif = sources(name, 720, { fill }).filter((s) => s.type === 'image/avif')
  return avif.map((s) => ({ media: s.media ?? (avif.length > 1 ? `not all and ${PHONE}` : undefined), srcset: s.srcSet, sizes: s.sizes ?? sizes }))
}

/** 720, 960 and 1440 pixels wide, and 1920 and 2400 for an `xl` photo (from `min`, up to `max`); small originals have fewer distinct sizes */
export function srcSet(name: PhotoName, format: Format = 'webp', max = Infinity, min: Width = 720) {
  const m = media[name]
  const seen = new Set<number>()
  return WIDTHS.filter((w) => w >= min && w <= max && (w <= 1440 || m.xl)).flatMap((w) => {
    const actual = Math.min(w, m.w)
    if (seen.has(actual)) return []
    seen.add(actual)
    return [`${src(name, w, format)} ${actual}w`]
  }).join(', ')
}
