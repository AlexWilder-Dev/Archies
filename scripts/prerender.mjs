// Writes every page of the three sites as real HTML after `vite build`, so
// search engines and link previews see each page's content, title and
// structured data. Also writes the sitemap, robots.txt and 404 page.
//
//   vite build && vite build --ssr src/ssr.tsx --outDir dist-ssr && node scripts/prerender.mjs

import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const DIST = 'dist'
const ssr = await import(pathToFileURL(path.resolve('dist-ssr/ssr.js')).href)

const all = []
for (const site of ssr.sites) {
  const tplPath = path.join(DIST, site.folder, 'index.html')
  const tpl = await readFile(tplPath, 'utf8')
  if (!tpl.includes('<!--meta-->') || !tpl.includes('<!--app-->')) throw new Error('template markers missing in ' + tplPath)
  for (const page of site.pages) {
    const app = ssr.render(site.id, page.path)
    const html = tpl
      .replace(/\/\*days\*\/.*?\/\*days\*\//, JSON.stringify(ssr.evening.days))
      .replace(/\/\*from\*\/.*?\/\*from\*\//, String(ssr.evening.from))
      .replace(/<!--meta-->[\s\S]*?<!--\/meta-->/, ssr.head(site.id, page.path)).replace('<!--app-->', app)
    const out = path.join(DIST, site.folder, page.path, 'index.html')
    await mkdir(path.dirname(out), { recursive: true })
    await writeFile(out, html)
    if (!page.hidden) all.push(ssr.url(site.id, page.path))
    console.log('page', path.relative(DIST, out), (html.length / 1024).toFixed(0) + 'kB')
  }
}

// GitHub Pages serves 404.html for anything it can't find: send people to the main site
const hub = await readFile(path.join(DIST, 'index.html'), 'utf8')
await writeFile(
  path.join(DIST, '404.html'),
  hub
    .replace(/<title>[^<]*<\/title>/, "<title>Page not found · Archie's</title>")
    .replace('<meta name="description"', '<meta name="robots" content="noindex" />\n    <meta name="description"'),
)

const today = new Date().toISOString().slice(0, 10)
await writeFile(
  path.join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    all.map((u) => `  <url><loc>${u}</loc><lastmod>${today}</lastmod></url>`).join('\n') +
    `\n</urlset>\n`,
)
await writeFile(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${ssr.ORIGIN}${ssr.BASE}sitemap.xml\n`)
await rm('dist-ssr', { recursive: true, force: true })
console.log(all.length, 'pages in the sitemap')
