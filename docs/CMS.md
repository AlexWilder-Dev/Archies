# Editing the sites with Sanity

The three Archie's sites are set up for [Sanity](https://www.sanity.io), so the restaurant can change menus, opening hours, private hire details, events and page titles themselves, without touching code.

Until a Sanity project is connected nothing changes: the sites build from the content files in `content/`. Connecting Sanity takes about twenty minutes, once.

## What can be edited

For **each restaurant** (Herne Hill and Archway):

| In the Studio | What it changes on the site |
|---|---|
| **Details, hours & private hire** | Name, address, phone, email, social links, gift card link, and the Mailchimp sign-up address for the newsletter box (from Mailchimp's embedded form; without it the box is hidden). Opening hours for each day (with a first-table time, e.g. 10am on Sundays), lunch and dinner times. Booking rules (party size, times between tables). Private hire spaces, capacities, times of day, details, occasions and food choices, and who enquiries go to. The service-charge note and dietary key. |
| **Menus** | Every menu, section, dish, price, description, dietary mark (v, vg, gf, gf*) and add-on, in order. The home page boards and the dietary filters follow automatically. |
| **Feasting menus** (Herne Hill) | Both feasting menus and their prices. The private hire enquiry's estimate uses the price per person. |
| **Photos** (the *Photos* tab) | Every photo on the site, by page: the photos filling the first screen, the price boards and each dish on them, the pinned prints and their captions, the arches, the menu pages, private hire and What's on. Upload a new photo (with a line saying what it shows, for screen readers, and a focus point for cropping) or pick one already on the site, change the caption, publish, and the site shows it a minute or two later. |
| **Events** | Supper clubs, pop-ups and parties, each with an optional photo: uploaded, or picked from the restaurant's own. Something on every week (like Taco Tuesday) is one event set to repeat weekly, optionally until a last date; it shows once, as "Every Tuesday", dated its next time. While there's one coming up, the restaurant has a What's on page, linked from the bar and footer, with each event as a poster. They also appear on the restaurant's home page (and Archway's private hire page) and on the main site, and are listed for Google's event search. Each one disappears after its date, and the What's on page goes with the last one. |
| **Page titles & descriptions** | What Google and link previews show for each page. |
| **Announcement** (under *Details → More*) | A strip along the top of every page, e.g. Christmas hours, with optional dates to show it from and until. |

For the **main Archie's site**: its announcement, page titles, the company that runs both restaurants (named on the privacy page), and the two restaurants' photos on its front page.

Everything that repeats a fact is worked out from these. Change Herne Hill's closing time and the hours table, the open-now line, the booking times, the evening look, the footer and Google's listing all follow. The same goes for prices and capacities.

The design stays in the code. Uploaded photos never load from Sanity: each build fetches them once and makes them into the site's own files, in the same sizes and formats as the site's other photos, so they're as quick and as sharp, and visitor traffic doesn't count against Sanity's free plan. A photo filling the screen looks best at least 2000 pixels wide.

## Setting it up

**Already done.** The project is **Archie's** (ID `8hjai48g`, dataset `production`, public). The current content is in it, the Studio is at https://archies.sanity.studio, and the builds read from it (`.github/workflows/deploy.yml` and `netlify.toml` name the project). Still to do: invite the team (step 5), and connect publishing to rebuilds (step 4) once the sites are on their host. The steps below are for setting it up again from scratch.

You'll need: a Sanity account (free), and admin access to this GitHub repository.

### 1. Create the Sanity project

1. Sign up at [sanity.io](https://www.sanity.io) and create a new project called **Archie's**. Use the dataset **production**, with **public** visibility. (Public means the published content can be read without a key. It's the same content that's on the live sites anyway.)
2. Copy the **Project ID** from the project's page at [sanity.io/manage](https://www.sanity.io/manage).

### 2. Start the Studio and load the current content

```bash
cd studio
echo "SANITY_STUDIO_PROJECT_ID=your-project-id" > .env
npm install
npx sanity login
npm run import       # loads everything currently on the sites into Sanity
npm run deploy       # puts the Studio online at https://archies.sanity.studio
```

`npm run import` reads `studio/seed/content.ndjson`. To regenerate that file from `content/`, run `npm run cms:seed` at the repository root first. `npm run dev` runs the Studio on your own computer at http://localhost:3333 instead of deploying it.

### 3. Tell the build where the content is

The build uses project `8hjai48g` unless told otherwise. For a different project, go to the repository's **Settings → Secrets and variables → Actions → Variables** in GitHub and add:

| Name | Value |
|---|---|
| `SANITY_PROJECT_ID` | the project ID |
| `SANITY_DATASET` | `production` |

If you chose a **private** dataset, also create a read token in Sanity (**API → Tokens**, Viewer) and add it under **Secrets** as `SANITY_READ_TOKEN`.

From the next build on, the sites are built from what's published in Sanity.

### 4. Rebuild when something is published

So that pressing *Publish* updates the sites by itself:

1. In GitHub, create a fine-grained personal access token (**Settings → Developer settings → Personal access tokens**). Give it access to this repository only, with the **Contents: Read and write** permission.
2. In Sanity, go to **API → Webhooks → Create webhook**:
   - **URL:** `https://api.github.com/repos/AlexWilder-Dev/Archies/dispatches`
   - **Dataset:** production. **Trigger on:** create, update, delete.
   - **Filter:** `_type in ["venue", "settings", "menu", "feastMenu", "event", "page", "photosHerneHill", "photosArchway", "photosHub"]`
   - **Projection:** `{"event_type": "sanity-publish"}`
   - **HTTP method:** POST
   - **HTTP headers:** `Authorization: Bearer <the GitHub token>` and `Accept: application/vnd.github+json`

After a publish, the sites update in about two minutes. A rebuild also runs every morning, so announcements and events appear and disappear on their dates.

### 5. Invite the team

In [sanity.io/manage](https://www.sanity.io/manage), go to **Members → Invite** and add the people who'll edit. Give them the Editor role.

## Safety

- **Drafts stay private.** Only published content reaches the sites; drafts never do.
- **Incomplete content stops the build.** If what's published is incomplete (a missing day in the opening hours, an empty menu), the build stops and the live sites stay as they were. GitHub's *Actions* tab says what's missing.
- **Mistakes are caught early.** The Studio checks times (24-hour, like 17:30), required fields and the length of page titles and descriptions as you type.
- **Nothing is lost.** Sanity keeps a history of every change, and any document can be restored from it.

## For developers

| Command | What it does |
|---|---|
| `npm run cms:pull` | Writes `content/*.json` from Sanity (needs `SANITY_PROJECT_ID`; does nothing without it). `npm run build` runs it first. |
| `npm run cms:uploads` | Makes each photo uploaded in Sanity into the site's own files (`public/media/up-*`, not kept in git) and lists them in `src/shared/media-uploads.json`. `npm run build` runs it after `cms:pull`. A photo that can't be fetched leaves its spot with the photo it had. |
| `npm run cms:seed` | Writes `studio/seed/content.ndjson` from `content/*.json`, for `sanity dataset import`, and the Studio's lists of photos and photo spots. |
| `npm run cms:check` | Proves content → Sanity → content round-trips exactly, every field exists in the Studio's schemas, and values pass the Studio's rules. Runs in CI. |
| `npm run studio` | Runs the Studio locally. |

The mapping between the content files and Sanity documents is in `scripts/cms/map.mjs`, the schemas are in `studio/schemas/`, and the content types the sites use are in `src/shared/content.ts`.

Every photo on the sites sits in a named spot, listed in `src/shared/photo-spots.json` with the photo, caption and crop it starts with; the pages ask `spot('home_wall_2')` for theirs (`src/shared/spots.ts`). A content file keeps only the spots that differ (`photos` in `content/*.json`), and in the Studio each site's **Photos** page shows every spot with the picture in it now, a tab per page of the site. To give a new part of a page an editable photo, add a spot there, use it in the page, and run `npm run cms:seed`. Set `SANITY_STUDIO_SITE_URL` to the site's address once it's on its own domain, so the Studio's previews of the site's own photos come from there.
