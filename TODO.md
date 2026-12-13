# Launch to-do

Everything between the demo and the live site at archieslondon.co.uk. Tick items off as they're done.

**Who:** **You**: you, or the client through you · **Dev**: changes to this project.

## Decided

- archieslondon.co.uk is overwritten with the new site: main site at `/`, Herne Hill at `/herne-hill/`, Archway at `/archway/`.
- The old Herne Hill site (Wix, archieshernehill.co.uk) is taken down. The new Herne Hill pages stay.
- Hosting: Netlify, most likely, pointed at the current domain.
- Booking stays with SevenRooms. It connects through their API if access is granted, and links to SevenRooms' own booking page if not.
- Hire enquiries go by email to Josh. Neither current site has a form; both just say "email Josh".

## 1. Answers and logins to collect (You)

- [ ] **Herne Hill:** confirm it's only the old website going and the restaurant is staying.
- [ ] **To decide: keep the old Herne Hill address?** Keep paying for archieshernehill.co.uk (about £15 a year) so it forwards to the new Herne Hill page. Google already knows the old address, so Herne Hill keeps its place in search instead of starting again. Wix can still be cancelled either way.
- [ ] **SevenRooms:** ask the account manager for API access for both venues. They issue a client ID and secret for the venue group. Ask what it costs and how long it takes.
- [ ] **SevenRooms look:** the booking form on each Book a table page is SevenRooms' own, so its colours, logo and header picture are set in SevenRooms. Archway's still shows an older "Café, Bar & Bistro" header picture: worth updating there.
- [ ] **Domain:** who holds the login for archieslondon.co.uk (where it was bought, and the DNS settings)?
- [ ] **Domain:** where is archieslondon.co.uk's email hosted (Google Workspace, Microsoft 365, the web host)? hello@ and josh@ must keep working through the switch.
- [ ] **Newsletter:** confirm the Mailchimp list the current site uses is the one for both restaurants (the new site assumes so), and whether they want signups tagged by restaurant. Tags need their embed code from Mailchimp.
- [ ] **Privacy page:** the company's legal name and registered address, and its ICO registration number if it has one. They go in the Studio under Main site settings → Company, and the page names the company once they're in. Archie's should read the page and approve it.
- [ ] **Netlify:** create the account and connect this GitHub repository.
- [ ] **Sanity (content editing):** set up at https://archies.sanity.studio (project `8hjai48g`, on Alex's account for now). At handover: invite whoever at Archie's will edit menus, hours, events and photos and make one of them administrator, delete the "Setup" API token, point the publish webhook at the host's build hook (docs/HOSTING.md), and set `SANITY_STUDIO_SITE_URL` to the real domain so the Studio's photo previews come from there.
- [ ] **Archway cheesecake photo:** the chalkboard's cheesecake photo is the wrong cake. They can upload the right one in the Studio (Archie’s Archway → Photos → Home page → Lunch board: Basque cheesecake).
- [ ] **Storekit, Herne Hill:** set the brunch section's hours in Storekit. It's marked "always open", so brunch can be ordered in the evening. The order page greys out any section outside its Storekit hours, from the next build.
- [ ] **Storekit, Archway:** the lunch section is called "LUNCH (FROM 12pm)" but its hours are 8am–3:15pm; and it's in a second Storekit menu that Storekit's ordering connection doesn't share, so lunch dishes never reach the site's order page. Move them into the main menu (with the right hours) to fix both.
- [ ] **Storekit, Archway:** give the Spiced Blackberry & Apple French Toast an order code (PLU). Without one, Storekit only lets it be added on its own page, so the site's order page sends customers there for it.
- [ ] **Storekit, Herne Hill:** add pickup times in Storekit (the restaurant is looking at this, 11 December). Once Storekit offers them, the order page asks for a day and time as Archway's does.
- [ ] **Content sign-off:** someone at Archie's checks hours, menus and prices, hire details, email addresses and photos against how things really are now.

## 2. Building (Dev)

- [ ] **GitHub Pages (the demo):** in the repository's Settings → Pages, set Source to "GitHub Actions". While it's "Deploy from a branch", GitHub also publishes the raw branch on every push, and if that lands after the built site the demo shows unbuilt pages (it happened on 10 December).
- [ ] **Production build:** build for archieslondon.co.uk at the root (`SITE_URL=https://archieslondon.co.uk/`, plus `SITE_INDEX=true` for production only) and re-run every check: pages, links, accessibility and speed. This catches anything still assuming `/Archies/`.
- [ ] **Netlify setup:** build settings, plus caching so returning visitors load from their browser, plus security headers.
  - A daily build (a scheduled build hook, early morning), so past events and the What's on page drop off and Storekit's dish photos refresh. GitHub's own morning build does this for the demo, but GitHub pauses scheduled builds after 60 days without a commit.
- [ ] **Old addresses:** send archieslondon.co.uk's current pages to their new homes, so links in Google, Instagram bios and elsewhere keep working:
  - `/hire/` → `/archway/private-hire/`
  - `/menus/` → `/archway/menu/`
  - `/bookings/` → `/archway/book/`
  - `/events/` → events on the main site
  - `/contact/` → the main site's contact details
  - `/iframe-test/` → `/`
  - (`/careers/` already matches.)
- [x] **Booking:** each Book a table page shows that restaurant's SevenRooms booking page (`links.bookings` in its content), so bookings are real and go straight into SevenRooms.
  - [ ] With API access later: live tables and times in the site's own design (`src/shared/BookView.tsx`), through a small server function that keeps the SevenRooms credentials off the page.
- [ ] **Hire enquiry form:** each enquiry is emailed to Josh through Netlify's form handling, with spam filtering. The email link stays as a backup. Herne Hill and Archway each have the form.
- [x] **Newsletter:** the sign-up box on every footer adds people to the Mailchimp list the current site uses (the address is `links.newsletter` in each restaurant's content). It's live on the demo too, so a test signup there lands in their real list.
- [x] **Privacy policy page:** `/privacy/` on the main site, linked from every footer and from the newsletter box. It covers the newsletter, bookings, orders, gift cards and emails, and says the site sets no cookies or trackers. Keep it in step if that changes (for example, adding analytics).
- [ ] **Visitor stats:** without cookies, so no cookie banner is needed. Use Netlify's own analytics or Plausible; check costs first.
- [ ] **README:** rewrite it from "demo" to "the live site": how to edit content, and who to call for what.

## 3. Launch day (You, with Dev)

- [ ] **Before touching DNS,** screenshot or export every DNS record for archieslondon.co.uk. Mail records (MX, SPF, DKIM) must come through unchanged, or email stops.
- [ ] **Add the domain in Netlify.** Point the website records at Netlify and leave the mail records alone. Netlify sets up HTTPS itself; check the padlock shows.
- [ ] **Keep the old hosting:** don't cancel the WordPress hosting or Wix until the new site is live, email works, and everything below is checked.
- [ ] **Checks on the live domain:**
  - [ ] Every page opens, on a phone and a computer.
  - [ ] Booking reaches SevenRooms with the right restaurant, date, time and party size.
  - [ ] An order from each restaurant reaches Storekit's checkout with the basket (and, for Archway, the pickup time).
  - [ ] A test hire enquiry arrives in Josh's inbox.
  - [ ] A test newsletter signup appears in Mailchimp.
  - [ ] An email to hello@ still arrives.
  - [ ] The old addresses (`/hire/`, `/menus/`…) land on the right pages.
  - [ ] Link previews (WhatsApp, Instagram) show the right photo and title.

## 4. After launch (You)

- [ ] **Google Search Console:** verify archieslondon.co.uk and submit `https://archieslondon.co.uk/sitemap.xml`.
- [ ] **Google Business Profiles:**
  - Herne Hill's website link → `archieslondon.co.uk/herne-hill/` (it currently points at the old Wix site).
  - Archway's → `archieslondon.co.uk/archway/`.
  - Check the hours, menu and booking links match the site.
- [ ] **Update links elsewhere:** Instagram bios, Facebook pages, TripAdvisor and any listing sites.
- [ ] **Storekit:** let them know online orders for both restaurants now start on the website. Their reports credit those orders to it.
- [ ] **First week:** watch Search Console and Netlify for broken links or pages Google can't find.

## 5. Worth another look (optional)

- [ ] **Events:** add upcoming supper clubs and pop-ups in Sanity, with ticket links (Archway currently sells event tickets through OpenTable). The first one published brings each restaurant's What's on page.
- [ ] **Your own list:**

## Done

- [x] Three sites: main, Herne Hill, Archway. Every page is prerendered with search data.
- [x] Content editable through Sanity (set up, waiting for an account), photos included: every photo on the sites can be uploaded or swapped, with its caption.
- [x] Online ordering through Storekit at both restaurants, in the site's own design, with Storekit's dish photos.
- [x] What's on pages at both restaurants, there only while something is coming up.
- [x] The demo kept out of search (noindex); indexable automatically on the real domain.
- [x] Speed pass: lighter scripts and photos. Slow-phone scores are 96–100, and desktop scores 100 in every category apart from SEO, which noindex holds back on the demo.
- [x] Visit alert script removed.
- [x] Careers page at `/careers/`, linked from every footer.
- [x] Main site's first screen redesigned: the Archie's sign, then each restaurant's room in an arch in its own colour. Both restaurants fit on a phone's first screen, and it downloads less than the side-by-side shopfronts did.
