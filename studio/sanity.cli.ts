import { defineCliConfig } from 'sanity/cli'

export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID || 'replace-me',
    dataset: process.env.SANITY_STUDIO_DATASET || 'production',
  },
  // the Studio's address once deployed: https://archies.sanity.studio
  studioHost: process.env.SANITY_STUDIO_HOST || 'archies',
})
