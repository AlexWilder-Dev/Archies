import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

// Three sites, one build: the main Archie's site at the base, and each
// restaurant in its own folder. Pages are prerendered after the build
// (scripts/prerender.mjs), so every URL is a real page for search engines.
//
// Where they're published is one setting, SITE_URL, e.g. https://archieslondon.co.uk/
// (its path is where the main site starts). Without it, the build is the github.io demo.
// Search engines may list the pages only with SITE_INDEX=true: set it for the real
// domain's production builds alone, never for previews.
const HOSTS = ['NETLIFY', 'VERCEL', 'RENDER', 'CF_PAGES']
if (!process.env.SITE_URL && HOSTS.some((h) => process.env[h])) throw new Error('Set SITE_URL (e.g. https://archieslondon.co.uk/) for this build')
const SITE = new URL(process.env.SITE_URL ?? 'https://alexwilder-dev.github.io/Archies/')
if (SITE.search || SITE.hash) throw new Error('SITE_URL is just the address, e.g. https://archieslondon.co.uk/')
const BASE = SITE.pathname.replace(/\/*$/, '/')
const INDEX = process.env.SITE_INDEX === 'true'
const SITES = ['herne-hill', 'archway']

// In development, deep links inside a site load that site's page.
function siteFallback(): Plugin {
  return {
    name: 'site-fallback',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const url = req.url ?? ''
        for (const s of SITES) {
          const root = `${BASE}${s}/`
          if (url.startsWith(root) && !/\.[a-z0-9]+(\?|$)/i.test(url.split('?')[0]) && url.split('?')[0] !== root) {
            req.url = root + (url.includes('?') ? url.slice(url.indexOf('?')) : '')
          }
        }
        next()
      })
    },
  }
}

export default defineConfig(({ isSsrBuild }) => ({
  base: BASE,
  appType: 'mpa',
  define: { __SITE_ORIGIN__: JSON.stringify(SITE.origin), __SITE_INDEX__: JSON.stringify(INDEX) },
  plugins: [react(), siteFallback()],
  build: {
    target: 'es2020',
    assetsInlineLimit: 0,
    rollupOptions: isSsrBuild
      ? undefined
      : {
          input: {
            hub: 'index.html',
            'herne-hill': 'herne-hill/index.html',
            archway: 'archway/index.html',
          },
        },
  },
}))
