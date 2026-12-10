// Writes every page of the three sites as real HTML after `vite build`, so
// search engines and link previews see each page's content, title and
// structured data. Also writes the sitemap, robots.txt and 404 page.
//
//   vite build && vite build --ssr src/ssr.tsx --outDir dist-ssr && node scripts/prerender.mjs

import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const DIST = 'dist'
const ssr = await import(pathToFileURL(path.resolve('dist-ssr/ssr.js')).href)

// The three faces every first screen uses, fetched alongside the stylesheet
// rather than after it, so the text doesn't reflow when they arrive
const assets = await readdir(path.join(DIST, 'assets'))
const FACES = ['comfortaa-latin-700-normal', 'comfortaa-latin-300-normal', 'alegreya-sans-latin-400-normal']
const fonts = FACES.map((face) => {
  const file = assets.find((f) => f.startsWith(face + '-') && f.endsWith('.woff2'))
  if (!file) throw new Error('font file missing: ' + face)
  return `<link rel="preload" href="${ssr.BASE}assets/${file}" as="font" type="font/woff2" crossorigin />`
}).join('\n    ')

const all = []
for (const site of ssr.sites) {
  const tplPath = path.join(DIST, site.folder, 'index.html')
  const tpl = await readFile(tplPath, 'utf8')
  if (!tpl.includes('<!--meta-->') || !tpl.includes('<!--app-->')) throw new Error('template markers missing in ' + tplPath)
  for (const page of site.pages) {
    const app = ssr.render(site.id, page.path)
    // (function replacements, so a "$" in the content is never read as a pattern)
    const html = tpl
      .replace('<html ', () => `<html data-build-day="${ssr.BUILD_DAY}" `)
      .replace(/\/\*days\*\/.*?\/\*days\*\//, () => JSON.stringify(ssr.evening.days))
      .replace(/\/\*from\*\/.*?\/\*from\*\//, () => String(ssr.evening.from))
      .replace(/\/\*hero\*\/.*?\/\*hero\*\//, () => (site.id === 'herne-hill' && page.path === '/' ? JSON.stringify(ssr.hero) : 'null'))
      .replace(/<!--meta-->[\s\S]*?<!--\/meta-->/, () => fonts + '\n    ' + ssr.head(site.id, page.path))
      .replace('<!--app-->', () => app)
    const out = path.join(DIST, site.folder, page.path, 'index.html')
    await mkdir(path.dirname(out), { recursive: true })
    await writeFile(out, html)
    if (!page.hidden) all.push(ssr.url(site.id, page.path))
    if (!html.includes(`<link rel="canonical" href="${ssr.ORIGIN}${ssr.BASE}`)) throw new Error('canonical link missing or off-site in ' + out)
    console.log('page', path.relative(DIST, out), (html.length / 1024).toFixed(0) + 'kB')
  }
}

// GitHub Pages serves 404.html for anything it can't find: send people to the main site
const hub = await readFile(path.join(DIST, 'index.html'), 'utf8')
await writeFile(
  path.join(DIST, '404.html'),
  hub
    .replace(/<title>[^<]*<\/title>/, "<title>Page not found · Archie's</title>")
    .replace(/<meta name="robots" content="[^"]*" \/>/, '<meta name="robots" content="noindex" />')
    // a missing page under one restaurant goes to that restaurant's home page
    .replace(
      '</head>',
      `<script>(function(){var m=location.pathname.match(/^${ssr.BASE.replace(/\//g, '\\/')}(${ssr.sites.filter((s) => s.folder).map((s) => s.folder.replace(/\/$/, '')).join('|')})\\//);if(m)location.replace('${ssr.BASE}'+m[1]+'/')})()</script>\n  </head>`,
    )
    // this copy of the main page isn't the page at this address, so the app draws it afresh
    .replace('<div id="root">', '<div id="root" data-fresh>'),
)

// every address under the one the site is published at, with no doubled slashes
for (const u of all) if (!u.startsWith(ssr.ORIGIN + ssr.BASE) || /[^:]\/\//.test(u)) throw new Error('sitemap address looks wrong: ' + u)
// no <lastmod>: every page is rebuilt daily, so a date would only say when the build ran
await writeFile(
  path.join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` + all.map((u) => `  <url><loc>${u}</loc></url>`).join('\n') + `\n</urlset>\n`,
)
// crawlers may still visit a demo build (that is how they read its "noindex"), but it offers no sitemap
await writeFile(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\n` + (ssr.INDEXABLE ? `\nSitemap: ${ssr.ORIGIN}${ssr.BASE}sitemap.xml\n` : ''))
await rm('dist-ssr', { recursive: true, force: true })
console.log(all.length, 'pages in the sitemap', ssr.INDEXABLE ? '(listed in search)' : '(kept out of search: noindex)')
