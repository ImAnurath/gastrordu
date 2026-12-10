import type { CollectionConfig } from 'payload'
import { isLoggedIn, publishedOrLoggedIn } from '../access'
import { revalidateCollection } from '../hooks/revalidate'
import { setUpdatedBy } from '../hooks/setUpdatedBy'

export const contentAccess: CollectionConfig['access'] = {
  read: publishedOrLoggedIn,
  create: isLoggedIn,
  update: isLoggedIn,
  delete: isLoggedIn,
}

export const contentVersions: CollectionConfig['versions'] = { drafts: true, maxPerDoc: 50 }

/** Audit trail + on-publish revalidation of the public routes that show this collection. */
export const contentHooks = (collection: string): CollectionConfig['hooks'] => {
  const revalidate = revalidateCollection(collection)
  return {
    beforeChange: [setUpdatedBy],
    afterChange: [revalidate.afterChange],
    afterDelete: [revalidate.afterDelete],
  }
}
