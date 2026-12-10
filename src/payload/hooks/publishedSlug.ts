import type { Payload, PayloadRequest } from 'payload'

export type SlugCollection = 'pages' | 'events' | 'news'

const SLUG_COLLECTIONS: readonly string[] = ['pages', 'events', 'news'] satisfies SlugCollection[]
export const isSlugCollection = (collection: string): collection is SlugCollection =>
  SLUG_COLLECTIONS.includes(collection)

/**
 * Slug of the last *published* version before the current one, or null if the doc was
 * never published before. Used in `afterChange`, where `previousDoc` is the latest
 * version (possibly a draft), so a slug renamed in a draft and published later would be
 * missed if compared against `previousDoc`.
 *
 * Payload 3.95 write order (pinned): `update` writes the new version (saveVersion →
 * db.createVersion) BEFORE the collection `afterChange` hooks run, and createVersion
 * flags that new row `latest: true` (every older row `latest: false`). So in
 * `afterChange` the version just written is the one with `latest: true`; when it is a
 * publish it is also the newest published entry and is skipped here. A draft save writes
 * a draft `latest` row, so the newest published entry is the previous publish.
 * Caveat: `maxPerDoc` prunes old versions, so after 50+ draft saves the previous publish
 * may be gone (returns null: no redirect, no old-path revalidation).
 */
export const lastPublishedSlug = async (
  payload: Payload,
  collection: SlugCollection,
  id: number | string,
  req?: PayloadRequest,
): Promise<string | null> => {
  const { docs } = await payload.findVersions({
    collection,
    where: { parent: { equals: id }, 'version._status': { equals: 'published' } },
    sort: '-updatedAt',
    limit: 2,
    depth: 0,
    overrideAccess: true,
    req,
  })
  const previous = docs.find((v) => !v.latest)
  return (previous?.version as { slug?: string | null } | undefined)?.slug ?? null
}
