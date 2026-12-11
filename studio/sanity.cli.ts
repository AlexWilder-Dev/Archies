import { defineCliConfig } from 'sanity/cli'

export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID || '8hjai48g',
    dataset: process.env.SANITY_STUDIO_DATASET || 'production',
  },
  // the Studio's address once deployed: https://archies.sanity.studio
  studioHost: process.env.SANITY_STUDIO_HOST || 'archies',
  // the deployed Studio, so later deploys update it without asking
  deployment: { appId: 'priw6wvkp5x3szlu6tq8f3df' },
})
