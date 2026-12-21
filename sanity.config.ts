'use client'

/**
 * This configuration is used to for the Sanity Studio that’s mounted on the `/app/studio/[[...tool]]/page.tsx` route
 */

import { visionTool } from '@sanity/vision'
import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'

// Go to https://www.sanity.io/docs/api-versioning to learn how API versioning works
import { apiVersion, dataset, projectId } from './src/sanity/env'
import { schema } from './src/sanity/schemaTypes'
import { structure } from './src/sanity/structure'

import { markdownSchema } from 'sanity-plugin-markdown'
export default defineConfig({
  basePath: '/studio',
  projectId,
  dataset,
  // Add and edit the content schema in the './sanity/schemaTypes' folder
  schema,
  document: {
    // There is only one profile, so it can't be created, copied or removed.
    newDocumentOptions: (options) => options.filter(({ templateId }) => templateId !== 'profile'),
    actions: (actions, { schemaType }) =>
      schemaType === 'profile'
        ? actions.filter(({ action }) => !['duplicate', 'delete', 'unpublish'].includes(action ?? ''))
        : actions,
  },
  plugins: [
    markdownSchema(),
    structureTool({ structure }),
    // Vision is for querying with GROQ from inside the Studio
    // https://www.sanity.io/docs/the-vision-plugin
    visionTool({ defaultApiVersion: apiVersion }),
  ],
})
