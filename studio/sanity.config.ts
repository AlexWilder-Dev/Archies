import { visionTool } from '@sanity/vision'
import { defineConfig, type Template } from 'sanity'
import { structureTool } from 'sanity/structure'
import { SINGLETONS, schemaTypes } from './schemas'
import { structure } from './structure'

// Set these once the Sanity project exists (see docs/CMS.md)
const projectId = process.env.SANITY_STUDIO_PROJECT_ID || 'replace-me'
const dataset = process.env.SANITY_STUDIO_DATASET || 'production'

const SITES = { 'herne-hill': 'Herne Hill', archway: 'Archway', hub: 'Main site' } as const
const TYPES = { menu: 'Menu', feastMenu: 'Feasting menu', event: 'Event', page: 'Page title & description' } as const

export default defineConfig({
  name: 'archies',
  title: 'Archie’s',
  projectId,
  dataset,
  plugins: [structureTool({ structure }), visionTool({ defaultApiVersion: '2025-02-19' })],
  schema: {
    types: schemaTypes,
    // new menus, events and pages start out belonging to the folder they're made in
    templates: (prev: Template[]) => [
      ...prev.filter((t) => !SINGLETONS.includes(t.schemaType)),
      ...Object.entries(SITES).flatMap(([site, siteTitle]) =>
        Object.entries(TYPES).map(([type, typeTitle]) => ({ id: `${type}-${site}`, title: `${typeTitle} · ${siteTitle}`, schemaType: type, value: { site } })),
      ),
    ],
  },
  document: {
    // the restaurants and the main site settings are edited, never deleted or duplicated
    actions: (prev, { schemaType }) => (SINGLETONS.includes(schemaType) ? prev.filter(({ action }) => action !== 'delete' && action !== 'duplicate' && action !== 'unpublish') : prev),
    // "Create new" offers each kind of content for each site, so it lands in the right folder
    newDocumentOptions: (prev) => prev.filter((t) => /-(herne-hill|archway|hub)$/.test(t.templateId)),
  },
})
