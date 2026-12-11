# Archie's Studio

The Sanity Studio for the three Archie's sites: menus, opening hours, private hire, events, announcements and page titles.

Set-up, from creating the Sanity project to rebuilding the sites on publish, is in [`../docs/CMS.md`](../docs/CMS.md).

```bash
npm install
npm run dev      # http://localhost:3333
npm run import   # load the sites' current content into Sanity
npm run deploy   # https://archies.sanity.studio
```

The project is `8hjai48g`. To use another, set `SANITY_STUDIO_PROJECT_ID` in `studio/.env`.
