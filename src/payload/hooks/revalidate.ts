import { revalidatePath } from 'next/cache'
import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  CollectionBeforeChangeHook,
  CollectionSlug,
  GlobalAfterChangeHook,
  PayloadRequest,
  RequestContext,
} from 'payload'

/**
 * Next tags every rendered page with its route *file* path, route group included
 * (e.g. `/(site)/[slug]/page` + `/(site)/[slug]/layout`), so route patterns must be
 * revalidated with the group prefix. Literal URLs (`/haberler/x`) need no prefix.
 */
const ROUTE_GROUP = '/(site)'

/** Collections rendered inside arbitrary blocks: every page that can host blocks. */
const BLOCK_DATA = new Set(['announcements', 'gi-products', 'media', 'documents'])
const BLOCK_HOSTS = ['/', '/[slug]', '/etkinlikler/[slug]']
/** Collections an internal link (menu, quick links, buttons) can point to. */
const LINK_TARGETS = new Set(['pages', 'events', 'news'])

type SlugDoc = { slug?: string | null; _status?: string | null }

export const pathsFor = (collection: string, doc: SlugDoc): string[] => {
  if (BLOCK_DATA.has(collection)) return [...BLOCK_HOSTS]
  const slug = doc.slug
  if (!slug) return []
  switch (collection) {
    case 'pages':
      return slug === 'home' ? ['/'] : [`/${slug}`]
    case 'events':
      return ['/', '/etkinlikler', `/etkinlikler/${slug}`]
    case 'news':
      return ['/', '/haberler', `/haberler/${slug}`]
    default:
      return []
  }
}

const isPattern = (path: string) => path.includes('[')

/** revalidatePath only works inside a Next request; scripts and int tests have none. */
export const safeRevalidate = (path: string, type?: 'layout' | 'page') => {
  try {
    if (type) revalidatePath(path, type)
    else revalidatePath(path)
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    if (message.includes('static generation store missing')) return
    console.error(`[revalidate] ${path}: ${message}`)
  }
}

/** Revalidates one path: patterns (and `/` for block data) as layouts, literals as-is. */
const revalidateOne = (path: string, asLayout: boolean) => {
  if (isPattern(path)) safeRevalidate(`${ROUTE_GROUP}${path}`, 'layout')
  else if (asLayout) safeRevalidate(path, 'layout')
  else safeRevalidate(path)
}

const revalidateAll = () => safeRevalidate('/', 'layout')

const revalidateDoc = (collection: string, doc: SlugDoc) => {
  const blockData = BLOCK_DATA.has(collection)
  for (const path of pathsFor(collection, doc)) revalidateOne(path, blockData)
  if (LINK_TARGETS.has(collection)) safeRevalidate('/sitemap.xml')
  // Event / news lists and program blocks can sit on any page or event page.
  if (collection === 'events' || collection === 'news') {
    safeRevalidate('/arama-indeks.json')
    for (const path of BLOCK_HOSTS.filter(isPattern)) revalidateOne(path, true)
  }
}

type DocId = number | string

/**
 * The row visitors read, or null when the document is not public. A draft saved over a published
 * document only adds a version, so neither `previousDoc` (the latest version) nor the version
 * history (pruned by `maxPerDoc`) can tell.
 */
const findLive = async (collection: string, id: DocId, req: PayloadRequest): Promise<SlugDoc | null> => {
  const row = await req.payload.db.findOne<SlugDoc & { id: DocId }>({
    collection: collection as CollectionSlug,
    where: { id: { equals: id } },
    req,
  })
  return row?._status === 'published' ? row : null
}

/**
 * Live rows as they were before the write, by collection and id. A bulk update runs its documents
 * side by side and Payload copies the context along the way: they all share this one map.
 */
const liveBefore = (context: RequestContext) =>
  (context.liveBefore ??= new Map()) as Map<string, SlugDoc | null>
const docKey = (collection: string, id: DocId) => `${collection}:${id}`

/** `beforeChange` is for collections with drafts; it must run for `afterChange` to notice an unpublish. */
export const revalidateCollection = (
  collection: string,
): {
  beforeChange: CollectionBeforeChangeHook
  afterChange: CollectionAfterChangeHook
  afterDelete: CollectionAfterDeleteHook
} => ({
  beforeChange: async ({ data, originalDoc, context, req }) => {
    if (context.disableRevalidate || !originalDoc?.id) return data
    const live = liveBefore(context) // before the await: see above
    live.set(docKey(collection, originalDoc.id), await findLive(collection, originalDoc.id, req))
    return data
  },
  afterChange: async ({ doc, context, req }) => {
    if (context?.disableRevalidate) return doc
    const current = doc as SlugDoc & { id: DocId }
    const before = liveBefore(context).get(docKey(collection, current.id))
    if (current._status === 'draft') {
      if (!before) return doc // never published, or unpublished earlier
      if (await findLive(collection, current.id, req)) return doc // a draft next to the live version
    }

    revalidateDoc(collection, current)
    if (before?.slug && before.slug !== current.slug) revalidateDoc(collection, before)
    // Header menu / footer quick links (root layout of every page) take their label
    // from the referenced doc's title and their href from its slug.
    if (LINK_TARGETS.has(collection)) revalidateAll()
    return doc
  },
  afterDelete: ({ doc, context }) => {
    if (context?.disableRevalidate) return doc
    revalidateDoc(collection, doc as SlugDoc)
    revalidateAll() // links to the deleted doc may sit on any page
    return doc
  },
})

/** Site settings feed the header/footer of every page: revalidate the root layout. */
export const revalidateGlobal = (): { afterChange: GlobalAfterChangeHook } => ({
  afterChange: ({ doc, context }) => {
    if (!context?.disableRevalidate) revalidateAll()
    return doc
  },
})
