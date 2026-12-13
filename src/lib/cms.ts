import 'server-only'

import config from '@payload-config'
import { draftMode, headers } from 'next/headers'
import { getPayload, type Payload, type Where } from 'payload'
import { cache } from 'react'
import { isAnnouncementActive } from '@/lib/announcements'
import { isPastEvent } from '@/lib/events'
import { formatDateRangeTR, formatDateTR } from '@/lib/format'
import { lexicalText } from '@/lib/lexical-text'
import { docPath, isSafeRedirectPath } from '@/lib/preview'
import type { SearchEntry } from '@/lib/search'
import type { Announcement, Event, GiProduct, Media, News, Page, SiteSetting } from '@/payload-types'

/**
 * The only place public pages read Payload.
 *
 * Public reads run with `overrideAccess: false` and no user, so the collections'
 * access rules (published-only for anonymous readers) apply and `draft: false`
 * reads the published document. Drafts are only read when the caller asks AND
 * Next draft mode is on (only `/next/preview` enables it, after authenticating)
 * AND the request still carries a logged-in Payload user — that is why
 * `overrideAccess: true` is acceptable on that path.
 */

const DEPTH = 2 // populates media, documents and link references (resolveLinkHref needs >= 1)

export const getPayloadClient = (): Promise<Payload> => getPayload({ config })

/** Never throws: outside a Next request (scripts, tests) draft mode is simply off. */
const isDraftModeOn = async (): Promise<boolean> => {
  try {
    return (await draftMode()).isEnabled
  } catch {
    return false
  }
}

/**
 * The draft-mode cookie outlives the admin session (logout, shared office machines),
 * so draft reads additionally require a currently logged-in Payload user. Cached per request.
 */
const hasEditorSession = cache(async (): Promise<boolean> => {
  try {
    const payload = await getPayloadClient()
    const { user } = await payload.auth({ headers: await headers() })
    return !!user
  } catch {
    return false
  }
})

const wantsDraft = async (opts?: { draft?: boolean }): Promise<boolean> =>
  !!opts?.draft && (await isDraftModeOn()) && (await hasEditorSession())

const access = (draft: boolean) =>
  draft ? ({ draft: true, overrideAccess: true } as const) : ({ draft: false, overrideAccess: false } as const)

type SlugCollection = 'pages' | 'events' | 'news'

// React `cache` dedupes per request (generateMetadata + page); args must be primitives.
const findBySlug = cache(async (collection: SlugCollection, slug: string, draft: boolean) => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection,
    where: { slug: { equals: slug } },
    limit: 1,
    depth: DEPTH,
    ...access(draft),
  })
  return res.docs[0] ?? null
})

/**
 * Target of the redirect whose `from` is `path` (an old slug URL), or null. The slug
 * routes call this on a miss, before `notFound()`. Public read; same-site targets only.
 */
export const findRedirect = cache(async (path: string): Promise<string | null> => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'redirects',
    where: { from: { equals: path } },
    limit: 1,
    depth: 0,
    overrideAccess: false,
  })
  const to = res.docs[0]?.to
  return isSafeRedirectPath(to) && to !== path ? to : null
})

export async function getSiteSettings(): Promise<SiteSetting> {
  return cachedSiteSettings()
}
const cachedSiteSettings = cache(async (): Promise<SiteSetting> => {
  const payload = await getPayloadClient()
  return payload.findGlobal({ slug: 'site-settings', depth: DEPTH, draft: false, overrideAccess: false })
})

export async function getPageBySlug(slug: string, opts?: { draft?: boolean }): Promise<Page | null> {
  return (await findBySlug('pages', slug, await wantsDraft(opts))) as Page | null
}

export async function getEventBySlug(slug: string, opts?: { draft?: boolean }): Promise<Event | null> {
  return (await findBySlug('events', slug, await wantsDraft(opts))) as Event | null
}

export async function getNewsBySlug(slug: string, opts?: { draft?: boolean }): Promise<News | null> {
  return (await findBySlug('news', slug, await wantsDraft(opts))) as News | null
}

const allPublishedEvents = cache(async (featuredOnly: boolean): Promise<Event[]> => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'events',
    where: featuredOnly ? { featured: { equals: true } } : undefined,
    sort: 'startDate',
    pagination: false,
    depth: 1,
    ...access(false),
  })
  return res.docs
})

/**
 * upcoming: not yet past (still "upcoming" through the Istanbul end day), ascending by start;
 * past: descending by start; featured / all: ascending by start.
 */
export async function listEvents(opts: {
  mode: 'upcoming' | 'past' | 'featured' | 'all'
  limit?: number
  now?: Date
}): Promise<Event[]> {
  const now = opts.now ?? new Date()
  const events = await allPublishedEvents(opts.mode === 'featured')
  let result: Event[]
  switch (opts.mode) {
    case 'upcoming':
      result = events.filter((e) => !isPastEvent(e, now))
      break
    case 'past':
      result = events.filter((e) => isPastEvent(e, now)).reverse()
      break
    default:
      result = [...events]
  }
  return opts.limit && opts.limit > 0 ? result.slice(0, opts.limit) : result
}

export async function listNews(opts?: { limit?: number }): Promise<News[]> {
  const payload = await getPayloadClient()
  const limit = opts?.limit && opts.limit > 0 ? opts.limit : undefined
  const res = await payload.find({
    collection: 'news',
    sort: '-date',
    depth: 1,
    ...(limit ? { limit } : { pagination: false }),
    ...access(false),
  })
  return res.docs
}

export async function listActiveAnnouncements(now: Date = new Date()): Promise<Announcement[]> {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'announcements',
    sort: 'deadline',
    pagination: false,
    depth: DEPTH,
    ...access(false),
  })
  return res.docs.filter((a) => isAnnouncementActive(a, now))
}

export async function listGiProducts(): Promise<GiProduct[]> {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'gi-products',
    sort: ['group', 'order'],
    pagination: false,
    depth: 0,
    ...access(false),
  })
  return res.docs
}

/** Published slugs only (drafts would just 404, but should not be prerendered). */
export async function listAllSlugs(collection: SlugCollection): Promise<string[]> {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection,
    pagination: false,
    depth: 0,
    select: { slug: true },
    ...access(false),
  })
  return res.docs.map((d) => (d as { slug?: string | null }).slug).filter((s): s is string => !!s)
}

type GalleryLike = { id?: string | null; blockType: string; source?: string | null; category?: string | null; limit?: number | null }

/**
 * Resolves `source: 'category'` gallery blocks: images of that category (any category
 * when none is set), newest first, up to the block's limit. Keyed by block id.
 */
export async function getGalleryImages(blocks: readonly unknown[] | null | undefined): Promise<Record<string, Media[]>> {
  const galleries = ((blocks ?? []) as GalleryLike[]).filter(
    (b) => b.blockType === 'gallery' && b.source === 'category' && b.id,
  )
  if (galleries.length === 0) return {}
  const payload = await getPayloadClient()
  const entries = await Promise.all(
    galleries.map(async (b) => {
      const where: Where = { mimeType: { like: 'image/' } }
      if (b.category) where.category = { equals: b.category }
      const res = await payload.find({
        collection: 'media',
        where,
        sort: '-createdAt',
        limit: b.limit && b.limit > 0 ? b.limit : 12,
        depth: 0,
        overrideAccess: false,
      })
      return [b.id as string, res.docs] as const
    }),
  )
  return Object.fromEntries(entries)
}

/** Published pages, events and news for the sitemap (never drafts, never draft-mode aware). */
export async function listSitemapEntries(): Promise<{ path: string; updatedAt: string }[]> {
  const payload = await getPayloadClient()
  const collections = ['pages', 'events', 'news'] as const
  const lists = await Promise.all(
    collections.map(async (collection) => {
      const res = await payload.find({
        collection,
        pagination: false,
        depth: 0,
        select: { slug: true, updatedAt: true },
        ...access(false),
      })
      return res.docs.flatMap((d) => {
        const doc = d as { slug?: string | null; updatedAt?: string | null }
        return doc.slug ? [{ path: docPath(collection, doc.slug), updatedAt: doc.updatedAt ?? new Date(0).toISOString() }] : []
      })
    }),
  )
  return lists.flat()
}

const TEXT_CAP = 3000

const capText = (parts: (string | null | undefined)[]): string =>
  parts.filter(Boolean).join(' ').replace(/\s+/g, ' ').trim().normalize('NFC').slice(0, TEXT_CAP)

// Composed letters only, so what is shown and highlighted matches the folded query.
const nfc = (s: string | null | undefined): string => (s ?? '').normalize('NFC')

/** Published events and news for the search index: what visitors can already read, nothing else. */
export async function listSearchEntries(): Promise<SearchEntry[]> {
  const payload = await getPayloadClient()
  const [events, news] = await Promise.all(
    (['events', 'news'] as const).map((collection) =>
      payload.find({ collection, pagination: false, depth: 0, ...access(false) }),
    ),
  )
  const eventEntries = (events.docs as Event[]).flatMap((e): SearchEntry[] => {
    if (!e.slug) return []
    const blockText = (e.layout ?? []).map((b) =>
      b.blockType === 'richText' || b.blockType === 'imageText' ? lexicalText(b.content) : '',
    )
    const programText = (e.program ?? []).flatMap((p) => [p.title, p.description, p.location])
    return [
      {
        kind: 'event',
        href: docPath('events', e.slug),
        title: nfc(e.title),
        dateLabel: formatDateRangeTR(e.startDate, e.endDate),
        sort: new Date(e.startDate).getTime() || 0,
        summary: nfc(e.summary),
        text: capText([e.venue, ...programText, ...blockText]),
      },
    ]
  })
  const newsEntries = (news.docs as News[]).flatMap((n): SearchEntry[] =>
    n.slug
      ? [
          {
            kind: 'news',
            href: docPath('news', n.slug),
            title: nfc(n.title),
            dateLabel: formatDateTR(n.date),
            sort: new Date(n.date).getTime() || 0,
            summary: nfc(n.summary),
            text: capText([lexicalText(n.body)]),
          },
        ]
      : [],
  )
  return [...eventEntries, ...newsEntries]
}
