import type { CollectionAfterChangeHook, PayloadRequest } from 'payload'
import { docPath } from '../../lib/preview'
import { SLUG_REDIRECT_CONTEXT } from '../collections/Redirects'
import { lastPublishedSlug, type SlugCollection } from './publishedSlug'
import { safeRevalidate } from './revalidate'

const logBulkErrors = (req: PayloadRequest, step: string, errors: unknown[] | undefined) => {
  if (errors?.length) req.payload.logger.error({ errors }, `slugRedirects: bulk ${step} failed`)
}

/**
 * When a published doc's slug changes, keeps its old URL working:
 * upserts `old path → new path`, repoints redirects that targeted the old path (no
 * chains) and drops any redirect from the new path (no loops). Compares against the
 * last published slug, not `previousDoc` (which may be a draft).
 */
export const slugRedirects =
  (collection: SlugCollection): CollectionAfterChangeHook =>
  async ({ doc, req }) => {
    if (doc._status !== 'published') return doc
    const oldSlug = await lastPublishedSlug(req.payload, collection, doc.id, req)
    if (!oldSlug || oldSlug === doc.slug || oldSlug === 'home') return doc

    const from = docPath(collection, oldSlug)
    const to = docPath(collection, doc.slug)
    // Passing `context` with `req` merges it into req.context for good (Payload's
    // createLocalReq reassigns it): restore it so the outer save's hooks are unaffected.
    const outerContext = req.context
    const opts = { req, overrideAccess: true, context: { disableRevalidate: true, [SLUG_REDIRECT_CONTEXT]: true } } as const
    const touched = new Set<string>([from, to])
    try {
      const existing = await req.payload.find({
        ...opts,
        collection: 'redirects',
        where: { from: { equals: from } },
        limit: 1,
        depth: 0,
      })
      const data = { from, to, reason: 'slug-change' as const }
      if (existing.docs[0]) {
        await req.payload.update({ ...opts, collection: 'redirects', id: existing.docs[0].id, data })
      } else {
        await req.payload.create({ ...opts, collection: 'redirects', data })
      }

      const repointed = await req.payload.update({
        ...opts,
        collection: 'redirects',
        where: { to: { equals: from } },
        data: { to },
      })
      for (const r of repointed.docs) touched.add(r.from)
      logBulkErrors(req, 'repoint', repointed.errors)

      const removed = await req.payload.delete({ ...opts, collection: 'redirects', where: { from: { equals: to } } })
      logBulkErrors(req, 'delete', removed.errors)
    } finally {
      req.context = outerContext
    }

    // No tag cache: a cached 404 (or old redirect) on any touched path must be dropped.
    for (const path of touched) safeRevalidate(path)
    return doc
  }
