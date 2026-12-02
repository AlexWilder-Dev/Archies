# Archie's: website concept

Speculative demo sites for **Archie's**, two neighbourhood restaurants in London, built as one group:

| Site | Demo URL | |
|---|---|---|
| **Archie's**, the main site | `/Archies/` | Both restaurants, which one to pick, private hire at both, gift cards and the newsletter. Links down to each restaurant. |
| **Archie's Herne Hill** | `/Archies/herne-hill/` | All-day Latin American restaurant and cocktail bar, 319–321 Railton Road, SE24. |
| **Archie's Archway** | `/Archies/archway/` | Neighbourhood restaurant, plant shop and event space, 36 Highgate Hill, N19. |

These are front-end demos: full visual design and interactions on static data. There is no CMS, database, payment or booking provider behind them, and the booking, private-hire enquiry and newsletter forms only show their success states.

## One group, three sites, one domain

The main site links to both restaurants, and every page of each restaurant links back to the main site and across to the other restaurant (bar, phone menu and footer). For search engines:

- **Every page is a real page.** Each URL (for example `/herne-hill/menu/brunch/`) is prerendered to HTML at build time with its own title, description, canonical link and link-preview tags, then the app takes over in the browser.
- **Structured data** (schema.org) on every page: each restaurant is a `Restaurant` with its address, opening hours and menus, and a `parentOrganization` pointing at the `Organization` on the main site, which lists both as `subOrganization`. Menu pages carry their menus as `Menu` data with prices, and sub-pages have breadcrumbs (Archie's › Herne Hill › Menus › Brunch).
- **`sitemap.xml` and `robots.txt`** list all pages of all three sites.
- Links from the earlier one-site demo (`#/menu?tab=drinks`, `#/book`…) redirect to the matching Herne Hill page.

For production the structure works best as **folders of one domain** (for example `archieslondon.co.uk/`, `/herne-hill/`, `/archway/`), so all three share one domain's authority. Set `SITE_BASE` (the path) and `VITE_ORIGIN` (the domain) when building. `robots.txt` only counts at a domain's root, so it takes effect there and not under the GitHub Pages project path.

## What's in each

- **Herne Hill**: the day/evening site from the earlier round. London time decides the state (evening from 5:30pm, Wednesday to Saturday), and the Day / Evening switch overrides it. It has the photo hero, the price board, the wall of prints with neon, feasting and private hire in the arch, menus set inside the arch as printed, both hire spaces with a seven-step enquiry, and booking.
- **Archway**: a daytime room, 8am–4pm on weekdays and 9am–4pm at weekends, so there is no evening state. The corner shopfront has yellow columns and green awnings. The chalkboard has the yellow zigzag border of the boards behind the counter, and switches itself from morning to lunch at twelve. The gallery wall over the green dado has yellow price-tag captions and hanging planters. Supper clubs and private hire sit in the arch. Menus are transcribed from archieslondon.co.uk. The enquiry for the whole restaurant goes to Josh. Booking runs to the kitchen's hours.
- **Main site**: both shopfronts under one sign, a "which one?" board based on what each place really offers, both restaurants with live open/closed status, and the three rooms for hire.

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
| Shared parts (menus, booking, enquiry, header, footer, events) | `src/shared/` |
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

The Herne Hill photos came from the restaurant (`npm run media`). The Archway photos come from archieslondon.co.uk (`npm run media:archway`). Both scripts rename the photos by what they show, resize them to WebP at 720px and 1440px wide, and build the link-preview images in `public/og/`. Originals are kept out of the repo in `intake/`.

Site by AlexWilder-Dev
