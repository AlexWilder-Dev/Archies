# Going live on archieslondon.co.uk

The demo runs on GitHub Pages. The real site runs on Vercel or Netlify, at the root of
archieslondon.co.uk, with `/herne-hill/` and `/archway/` as folders. Both hosts are set up
already: `vercel.json` and `netlify.toml` hold the build, the redirects from the old sites,
caching and security headers. Each host reads only its own file.

## The two settings

| Setting | Value | Where |
| --- | --- | --- |
| `SITE_URL` | `https://archieslondon.co.uk/` | every build (`netlify.toml` sets it; on Vercel add it in Project → Settings → Environment Variables, for all environments) |
| `SITE_INDEX` | `true` | **production only** (`netlify.toml` does this; on Vercel tick only "Production") |

Without `SITE_INDEX=true` every page says `noindex`, which is what previews and the demo want.
The build refuses to run on Vercel or Netlify without `SITE_URL`, so a page can't go out
pointing search engines at the demo.

For Sanity, the build needs `SANITY_PROJECT_ID` (`8hjai48g`) and `SANITY_DATASET` (`production`).
`netlify.toml` sets both; on Vercel add them for all environments (see [CMS.md](CMS.md)).

## Order of the move

1. **Create the project** on Vercel or Netlify from this repository and branch, with the settings above. Check the preview address it gives you: pages, menus, ordering, the newsletter.
2. **Rebuilds:** make a build hook on the host (Vercel: Settings → Git → Deploy Hooks; Netlify: Site configuration → Build hooks). Point the Sanity webhook at it instead of GitHub, and remove the GitHub token from Sanity. Add a daily call to the same hook (for example a scheduled GitHub Action, or the host's cron) at about 04:30, so events and announcements come and go on their dates.
3. **Domains:** add `archieslondon.co.uk`, `www.archieslondon.co.uk`, `archieshernehill.co.uk` and `www.archieshernehill.co.uk` to the project. The redirects send www and the old Herne Hill domain to the right pages.
4. **DNS, at GoDaddy (archieslondon.co.uk):** first export or screenshot every record. Change only the website records the host asks for (the `@` A record and the `www` CNAME). **Leave the email records exactly as they are:** MX, the SPF TXT, `autodiscover`, the DKIM `selector1`/`selector2` CNAMEs, DMARC and Microsoft's verification TXT. Otherwise hello@archieslondon.co.uk stops working.
5. **DNS, at Wix (archieshernehill.co.uk):** point the domain at the host the same way, in Wix's domain settings. Keep the domain's own renewal on when the Wix website plan is cancelled.
6. **Check** once it's live:
   - `curl -sI https://archieslondon.co.uk/herne-hill/` shows the security headers
   - a page's source has `<meta name="robots" content="index, follow` and a canonical on archieslondon.co.uk, with no `/Archies/`
   - `https://archieslondon.co.uk/robots.txt` lists the sitemap
   - `https://archieshernehill.co.uk/menu` lands on `/herne-hill/menu/`, and `/bookings/` on `/archway/book/`
   - an unknown address returns 404
7. **Search:** add the domain in Google Search Console, submit `https://archieslondon.co.uk/sitemap.xml`, and update both Google Business Profiles' website links.
8. **Then retire the old:** back up and cancel the WordPress hosting at Krystal, cancel the Wix website plan, and turn off the GitHub Pages workflow (or keep the demo, which stays out of search).
