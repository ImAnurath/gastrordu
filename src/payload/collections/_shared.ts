import type { CollectionConfig } from 'payload'
import { isLoggedIn, publishedOrLoggedIn } from '../access'
import { setUpdatedBy } from '../hooks/setUpdatedBy'

export const contentAccess: CollectionConfig['access'] = {
  read: publishedOrLoggedIn,
  create: isLoggedIn,
  update: isLoggedIn,
  delete: isLoggedIn,
}

export const contentVersions: CollectionConfig['versions'] = { drafts: true, maxPerDoc: 50 }

export const contentHooks: CollectionConfig['hooks'] = { beforeChange: [setUpdatedBy] }
