# Archie's: website concept

Speculative demo sites for **Archie's**, two neighbourhood restaurants in London, built as one group:

| Site | Demo URL | |
|---|---|---|
| **Archie's**, the main site | `/Archies/` | Both restaurants, which one to pick, private hire at both, gift cards and the newsletter. Links down to each restaurant. |
| **Archie's Herne Hill** | `/Archies/herne-hill/` | All-day Latin American restaurant and cocktail bar, 319–321 Railton Road, SE24. |
| **Archie's Archway** | `/Archies/archway/` | Neighbourhood restaurant, plant shop and event space, 36 Highgate Hill, N19. |

These are front-end demos: full visual design and interactions, with the content ready to be edited in Sanity (see below). The booking, private-hire enquiry and newsletter forms only show their success states. Archway's online ordering is real: see [Ordering for pickup](#ordering-for-pickup-archway).

## One group, three sites, one domain

The main site links to both restaurants, and every page of each restaurant links back to the main site and across to the other restaurant (bar, phone menu and footer). For search engines:

- **Every page is a real page.** Each URL (for example `/herne-hill/menu/brunch/`) is prerendered to HTML at build time with its own title, description, canonical link and link-preview tags, then the app takes over in the browser.
- **Structured data** (schema.org) on every page: each restaurant is a `Restaurant` with its address, opening hours and menus, and a `parentOrganization` pointing at the `Organization` on the main site, which lists both as `subOrganization`. Menu pages carry their menus as `Menu` data with prices, and sub-pages have breadcrumbs (Archie's › Herne Hill › Menus › Brunch).
- **Restaurants as search results**: opening hours, price range, map link, menus, a "reserve" action and (for Archway) an "order for pickup" action are in each restaurant's data, and events (supper clubs, pop-ups) become `Event` data on their dates.
- **`sitemap.xml` and `robots.txt`** list all pages of all three sites. Search engines are allowed large image previews. Moved pages redirect and are kept out of the index, and a missing page under a restaurant sends people to that restaurant's home page.
- Links from the earlier one-site demo (`#/menu?tab=drinks`, `#/book`…) redirect to the matching Herne Hill page.

For production the structure works best as **folders of one domain** (for example `archieslondon.co.uk/`, `/herne-hill/`, `/archway/`), so all three share one domain's authority. Set `SITE_BASE` (the path) and `VITE_ORIGIN` (the domain) when building. `robots.txt` only counts at a domain's root, so it takes effect there and not under the GitHub Pages project path.

## What's in each

- **Herne Hill**: the day/evening site from the earlier round. London time decides the state (evening from 5:30pm, Wednesday to Saturday), and the Day / Evening switch overrides it. It has the photo hero, the price board, the wall of prints with neon, feasting and private hire in the arch, menus set inside the arch as printed, both hire spaces with a seven-step enquiry, and booking.
- **Archway**: a daytime room, 8am–4pm on weekdays and 9am–4pm at weekends, so there is no evening state. The corner shopfront has yellow columns and green awnings. The chalkboard has the yellow zigzag border of the boards behind the counter, and switches itself from morning to lunch at twelve. The gallery wall over the green dado has yellow price-tag captions and hanging planters. Supper clubs and private hire sit in the arch. Menus are transcribed from archieslondon.co.uk. The enquiry for the whole restaurant goes to Josh. Booking runs to the kitchen's hours. Ordering for collection happens on the site, over Storekit (below).
- **Main site**: both shopfronts under one sign, a "which one?" board based on what each place really offers, both restaurants with live open/closed status, and the three rooms for hire.

## Ordering for pickup (Archway)

`/archway/order/` is Archie's Storekit ordering, in the site's own design. Storekit publishes each venue's ordering through a small public endpoint, worked out from the Storekit link, and the page talks to it directly from the browser, with no server of our own:

1. **The live menu** comes from Storekit when the page opens: every category, dish, price and what has sold out, set on menu paper in the arch. Tidying is only cosmetic (emoji and capitals out of the till names).
2. **Choosing a dish** opens a sheet with its choices from Storekit: sizes and flavours that must be picked, add-ons with their prices and limits, and anything sold out greyed out. The price updates as you choose.
3. **The basket** is kept on the page and in the browser for twelve hours, and checked against the menu each time the page opens (prices as they are now, sold-out dishes taken out with a note).
4. **Pickup day and time** come from Storekit's own slots, with the venue's minimum spend.
5. **Paying**: the basket and pickup time go to Storekit as a cart, and Storekit returns a link to its checkout with everything filled in. The customer pays there. Nothing is ordered or charged until they finish on Storekit. If Storekit reports a problem (a dish sold out in the meantime, a time that has gone), the page says so and lets them fix it.

If Storekit can't be reached, the page offers a retry and a link straight to Storekit. Dishes that Storekit only takes on its own page (currently the French toast) link there. The link to Storekit is `venue.links.orders` in `content/archway.json`: the page, the links in the bar, footer and home page, and the search data all follow it. To take ordering off the site, remove the link and the `/order/` page entry. Storekit's reports credit these orders to the website (`utm_source` the site's domain, `utm_medium=website`).

Code: `src/shared/storekit.ts` (talking to Storekit), `src/shared/OrderView.tsx` and `src/shared/styles/order.css` (the page), `src/archway/pages/Order.tsx` (Archway's settings).

## Accessibility and speed

Built to WCAG 2.2 AA, and checked with axe (WCAG 2.2 AA and best-practice rules) on every page at phone and desktop sizes, and in each step of the booking, enquiry and ordering forms:

- Every control works from the keyboard. Groups of options (party size, dates, times, spaces) are one Tab stop each, with arrow keys inside. Moving to the next step of a form takes focus to that step's heading, so screen readers announce it.
- Menus, sheets and the booking picker manage focus, close with Escape and keep the page behind out of reach while open.
- Colours meet contrast in both the day and evening states. Windows contrast themes (forced colours) get real outlines and system colours for chosen options.
- Motion follows the visitor's "reduce motion" setting: the neon switches on without flickering, photos and plants stay still, and Archway's changing words stop. The changing words also have a pause button, and everything else that moves by itself stops within five seconds.
- Pages are prerendered, so they read and work without JavaScript as far as they can, and the first screen shows before the script has loaded.

Speed: photos are AVIF with WebP for older browsers, in three widths. The photo that fills the first screen loads first, the three main typefaces are preloaded, and Herne Hill's day and evening photographs are both in the page so the right one shows straight away. Lighthouse (desktop) scores 100 in every category on every page tested; on its slow-phone setting the restaurant pages score 95–100 and the main site, with two large shopfront photos side by side, about 88.

## Editing content

Every fact on the sites (menus, prices, opening hours, contact details, private hire spaces and capacities, events, announcements, page titles) lives in `content/*.json`, and everything that repeats a fact is worked out from it.

The sites are set up for **Sanity** as their CMS: a ready-made Studio is in `studio/`, the current content can be imported with one command, the build pulls published content from Sanity when a project is connected, and publishing triggers a rebuild. Until a project is connected, the sites build from `content/*.json` as they are. Set-up takes about twenty minutes: see [`docs/CMS.md`](docs/CMS.md).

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

The Herne Hill photos came from the restaurant (`npm run media`). The Archway photos come from archieslondon.co.uk (`npm run media:archway`). Both scripts rename the photos by what they show, resize them to 720, 960 and 1440px wide as AVIF and WebP, and build the link-preview images in `public/og/`. Originals are kept out of the repo in `intake/`.

Site by AlexWilder-Dev
