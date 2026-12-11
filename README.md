# Archie's: website concept

Speculative demo sites for **Archie's**, two neighbourhood restaurants in London, built as one group:

| Site | Demo URL | |
|---|---|---|
| **Archie's**, the main site | `/Archies/` | Both restaurants, events at both, careers, gift cards and the newsletter. Links down to each restaurant, and to each one's private hire. |
| **Archie's Herne Hill** | `/Archies/herne-hill/` | All-day Latin American restaurant and cocktail bar, 319–321 Railton Road, SE24. |
| **Archie's Archway** | `/Archies/archway/` | All-day brunch, coffee and cocktails, and an event space, 36 Highgate Hill, N19. |

These are front-end demos: full visual design and interactions, with the content ready to be edited in Sanity (see below). Booking is real: each restaurant's Book a table page shows its SevenRooms booking page, so bookings go straight into SevenRooms (`src/shared/BookEmbed.tsx`; our own booking form, `src/shared/BookView.tsx`, is kept for when SevenRooms' API is connected). The newsletter signs people up to their Mailchimp list, and online ordering at both restaurants is real: see [Ordering for pickup](#ordering-for-pickup). The private-hire enquiry form only shows its success state, with the email to send.

## One group, three sites, one domain

The main site links to both restaurants, and every page of each restaurant links back to the main site and across to the other restaurant (bar, phone menu and footer). For search engines:

- **Every page is a real page.** Each URL (for example `/herne-hill/menu/brunch/`) is prerendered to HTML at build time with its own title, description, canonical link and link-preview tags, then the app takes over in the browser.
- **Structured data** (schema.org) on every page: each restaurant is a `Restaurant` with its address, opening hours and menus, and a `parentOrganization` pointing at the `Organization` on the main site, which lists both as `subOrganization`. Menu pages carry their menus as `Menu` data with prices, and sub-pages have breadcrumbs (Archie's › Herne Hill › Menus › Brunch).
- **Restaurants as search results**: opening hours, price range, map link, menus, a "reserve" action and an "order for pickup" action are in each restaurant's data, and events (supper clubs, pop-ups) become `Event` data on their dates, pointing at the restaurant's What's on page.
- **`sitemap.xml` and `robots.txt`** list all pages of all three sites. Search engines are allowed large image previews. Moved pages redirect and are kept out of the index, and a missing page under a restaurant sends people to that restaurant's home page.
- Links from the earlier one-site demo (`#/menu?tab=drinks`, `#/book`…) redirect to the matching Herne Hill page.

For production the structure works best as **folders of one domain** (for example `archieslondon.co.uk/`, `/herne-hill/`, `/archway/`), so all three share one domain's authority. The build takes one setting for where it's published, `SITE_URL` (for example `https://archieslondon.co.uk/`); without it, it builds this demo. Moving to the real domain, step by step: [`docs/HOSTING.md`](docs/HOSTING.md). `robots.txt` only counts at a domain's root, so it takes effect there and not under the GitHub Pages project path.

**This demo stays out of search.** Built for a `github.io` address, every page carries `noindex` and `robots.txt` lists no sitemap, so the preview never competes with the restaurant's real site. Pages are only listed in search when the build is made with `SITE_INDEX=true` as well, which belongs on the real domain's production builds alone: previews of changes stay out of search too.

## What's in each

- **Herne Hill**: the day/evening site from the earlier round. London time decides the state (evening from 5:30pm, Wednesday to Saturday), and the Day / Evening switch overrides it. It has the photo hero, the price board, the wall of prints with neon, feasting and private hire in the arch, menus set inside the arch as printed, both hire spaces with a seven-step enquiry, and booking. Ordering for collection happens on the site, over Storekit (below).
- **Archway**: a daytime room, 8am–4pm on weekdays and 9am–4pm at weekends, so there is no evening state. The corner shopfront has yellow columns and green awnings. The chalkboard has the yellow zigzag border of the boards behind the counter, and switches itself from morning to lunch at twelve. The gallery wall over the green dado has yellow price-tag captions and hanging planters. Supper clubs and private hire sit in the arch. Menus are transcribed from archieslondon.co.uk. The enquiry for the whole restaurant goes to Josh. Booking runs to the kitchen's hours. Ordering for collection happens on the site, over Storekit (below).
- **Main site**: the Archie's sign, then a door into each restaurant: its dining room in an arch framed in its own colour, with live open/closed status, Book a table and Menus. Both restaurants fit on a phone's first screen. Then events at both; private hire is on each restaurant's own page. Its careers page (`/careers/`, the same address as on the current archieslondon.co.uk) covers both restaurants, and every footer on all three sites links to it.

## Ordering for pickup

`/archway/order/` and `/herne-hill/order/` are each restaurant's Storekit ordering, in the site's own design. Storekit publishes each venue's ordering through a small public endpoint, worked out from the Storekit link, and the page talks to it directly from the browser, with no server of our own:

1. **The live menu** comes from Storekit when the page opens: every category, dish, price and what has sold out, set on menu paper in the arch. Nothing on the order page is typed in by hand, so a change on Storekit shows on the site the next time someone opens it. Tidying is only cosmetic: emoji, till markers (a trailing `*`, Herne Hill's "(HH)") and capitals come out of the till names, and Herne Hill's categories show food first, then drinks.
2. **Dish photos** are Storekit's own, each in a small arch at the end of its row and larger in the dish's sheet. The live menu doesn't include them, so each build reads which photo goes with which dish (`npm run photos`, part of `npm run build`) and writes `public/storekit/{site}.json`. The page then links to the photos on Storekit's image service (Uploadcare, `ucarecdn.com`), which crops and sizes them for each screen. New or changed photos show after the next build: every morning, and whenever content is published. If Storekit can't be reached during a build, the photos from the build before stay.
3. **Choosing a dish** opens a sheet with its choices from Storekit: sizes and flavours that must be picked, add-ons with their prices and limits, and anything sold out greyed out. The price updates as you choose.
4. **The basket** is kept on the page and in the browser for twelve hours, and checked against the menu each time the page opens (prices as they are now, sold-out dishes taken out with a note).
5. **When to collect** follows how each restaurant has set up Storekit. Archway takes orders ahead: the customer picks a day and time from Storekit's own slots, with the venue's minimum spend. Herne Hill takes orders only while it's open, to collect as soon as they're ready; outside those hours the page says when ordering opens next. If either restaurant changes this in Storekit, the page follows.
6. **Paying**: the basket and pickup time go to Storekit as a cart, and Storekit returns a link to its checkout with everything filled in. The customer pays there. Nothing is ordered or charged until they finish on Storekit. If Storekit reports a problem (a dish sold out in the meantime, a time that has gone), the page says so and lets them fix it.

If Storekit can't be reached, the page offers a retry and a link straight to Storekit. Dishes that Storekit only takes on its own page (currently Archway's French toast) link there, as do dishes that share a name with another dish (Herne Hill has two Lattes), because Storekit looks dishes up by name. The link to Storekit is `venue.links.orders` in each restaurant's content file (`content/archway.json`, `content/herne-hill.json`): the page, the links in the bar, footer and home page, and the search data all follow it. To take ordering off the site, remove the link and the `/order/` page entry. Storekit's reports credit these orders to the website (`utm_source` the site's domain, `utm_medium=website`).

Code: `src/shared/storekit.ts` (talking to Storekit), `scripts/storekit-photos.mjs` (the photos), `src/shared/OrderView.tsx` and `src/shared/styles/order.css` (the page), `src/archway/pages/Order.tsx` and `src/herne-hill/pages/Order.tsx` (each restaurant's settings).

## What's on

`/herne-hill/whats-on/` and `/archway/whats-on/` list each restaurant's events from Sanity, soonest first. A page only exists while something is coming up:

- **It appears when an event is published.** Publishing in Sanity rebuilds the sites, and the build makes the page, puts "What's on" in the bar, the phone menu and the footer, lists it in the sitemap and gives Google each event as `Event` data.
- **It goes when the last event has passed.** Each event shows until the end of its day. The next morning's rebuild leaves the page out, and a missing restaurant page sends visitors to that restaurant's home page. Before that rebuild, the visitor's browser already knows the date: the links go, and anyone opening the page is taken home.
- **Each event is a poster**: a photo in an arch with the date on a ticket, how soon it is ("Tonight", "Tomorrow", "This Saturday"), the time, price, description and booking link, or a "Sold out" stamp. Posters alternate sides down the page. A single event fills the page as its feature, and there's no limit on how many follow. Each event can name one of the restaurant's photos in Sanity; without one, the page uses a photo of the room, never one another event has chosen.
- The page is in each restaurant's colours: Herne Hill's cream by day and night colours in the evening, Archway's chalkboard. It ends with private hire and the restaurant's Instagram.

The home pages, Archway's private hire page and the main site still show what's coming up, with a link through to the full page.

Code: `src/shared/WhatsOn.tsx` and `src/shared/styles/whatson.css` (the page), `src/shared/whats-on-page.ts` (when it exists), `src/herne-hill/pages/WhatsOn.tsx` and `src/archway/pages/WhatsOn.tsx` (each restaurant's settings).

## Accessibility and speed

Built to WCAG 2.2 AA, and checked with axe (WCAG 2.2 AA and best-practice rules) on every page at phone and desktop sizes, and in each step of the booking, enquiry and ordering forms:

- Every control works from the keyboard. Groups of options (party size, dates, times, spaces) are one Tab stop each, with arrow keys inside. Moving to the next step of a form takes focus to that step's heading, so screen readers announce it.
- Menus, sheets and the booking picker manage focus, close with Escape and keep the page behind out of reach while open.
- Colours meet contrast in both the day and evening states. Windows contrast themes (forced colours) get real outlines and system colours for chosen options.
- Motion follows the visitor's "reduce motion" setting: the neon switches on without flickering, photos and plants stay still, and Archway's changing words stop. The changing words also have a pause button, and everything else that moves by itself stops within five seconds.
- Pages are prerendered, so they read and work without JavaScript as far as they can, and the first screen shows before the script has loaded.

Speed and smoothness:

- **The first screen comes from the HTML.** Every page is prerendered, so it draws before any script has run, and the script then takes over without redrawing it.
- **Photos** are AVIF with WebP for older browsers, at 720, 960 and 1440px wide, plus 360px for photos shown small (the arches on the main site's first screen). Phones never fetch the largest width, because past twice a phone's width a photo looks no sharper. The photo that fills the first screen is fetched first, the rest wait until they're near the screen, and the three main typefaces are preloaded.
- **Herne Hill's home page fetches one photograph, not two.** The page head knows the time of day before anything draws, fetches that photograph straight away, and leaves the other one alone until the day/evening switch asks for it. The price board does the same. With the phone sizes, an evening visitor on a phone now fetches 119KB of photographs on arrival instead of 429KB.
- **Less script before the page works.** The animation library's motion code arrives separately, after the page, so each site's own script is about a fifth smaller (the main site's went from 126KB to 101KB, compressed). The main site's sign rises in with CSS, so it starts with the first paint.
- **Scrolling is smooth.** The top bar redraws only when it crosses the photograph or hides, not on every scroll frame. Scrolling holds 60 frames a second on every page, even on a phone slowed to a quarter speed.
- **Lighthouse:** desktop scores 100 in every category on every page tested. On its slow-phone setting the restaurant pages score 92–100 and the main site 98–99. On this demo, SEO alone scores lower, because the pages are marked noindex.

## Easter egg

Tap the big ARCHIE'S sign at the top of the main page five times within a second, and a little black Scottie, the dog from the Archway photos, pops up in place of the I to say woof.

## Editing content

Every fact on the sites (menus, prices, opening hours, contact details, private hire spaces and capacities, events, announcements, page titles) lives in `content/*.json`, and everything that repeats a fact is worked out from it.

The sites are set up for **Sanity** as their CMS, photos included (every photo on the sites can be uploaded or swapped, with its caption): a ready-made Studio is in `studio/`, the current content can be imported with one command, the build pulls published content from Sanity when a project is connected, and publishing triggers a rebuild. Until a project is connected, the sites build from `content/*.json` as they are. Set-up takes about twenty minutes: see [`docs/CMS.md`](docs/CMS.md).

## Where things live

| | |
|---|---|
| Content: menus, hours, contacts, hire, events, page titles | `content/*.json` (or Sanity) |
| What the content means, and the phrases built from it | `src/shared/content.ts`, `src/*/data/` |
| Sanity Studio and its schemas | `studio/` |
| Sanity ↔ content mapping, pull, seed and check | `scripts/cms/` |
| Site paths and URLs | `src/shared/sites.ts` |
| Structured data | `src/*/seo.ts`, `src/shared/schema.ts` |
| Shared parts (menus, booking, ordering, enquiry, header, footer, events) | `src/shared/` |
| Palette and grounds | `src/shared/styles/base.css`, `src/archway/archway.css`, `src/hub/hub.css` |

## Develop

```bash
npm install
npm run dev       # dev server at /Archies/
npm run build     # pull from Sanity (if set up), type-check, build, prerender every page, write the sitemap
npm run cms:check # prove the content and the Sanity Studio agree
npm run preview   # serve the build
```

`.github/workflows/deploy.yml` builds and publishes on every push. In the repository's Pages settings, Source must be set to **GitHub Actions**.

### Media

The Herne Hill photos came from the restaurant (`npm run media`; it only makes the photos it hasn't made yet). The Archway photos come from archieslondon.co.uk and the restaurant's own photography (`npm run media:archway`; it only makes the photos it hasn't made yet, and `npm run media:archway -- --all` makes every one again). Both scripts rename the photos by what they show, resize them to 360, 720, 960 and 1440px wide as AVIF and WebP, leave out the camera's metadata, and build the link-preview images in `public/og/`. The photos that fill each restaurant's first screen, and the evening cocktail on Herne Hill's chalkboard, also come 1920 and 2400px wide for big screens, and Archway's has an upright crop for phones and tablets held upright. Herne Hill's evening steak and cocktail are enlarged from the restaurant's small files until the full-size originals come (see `scripts/process-media.mjs`). Originals are kept out of the repo in `intake/`.

Site by AlexWilder-Dev
