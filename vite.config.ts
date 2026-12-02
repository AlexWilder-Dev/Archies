import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

// Three sites, one build: the main Archie's site at the base, and each
// restaurant in its own folder. Pages are prerendered after the build
// (scripts/prerender.mjs), so every URL is a real page for search engines.
const BASE = process.env.SITE_BASE ?? '/Archies/'
// today in London, shared by the client and prerender builds
const BUILD_DAY = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London' }).format(new Date())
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
  define: { __BUILD_DAY__: JSON.stringify(process.env.BUILD_DAY ?? BUILD_DAY) },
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
