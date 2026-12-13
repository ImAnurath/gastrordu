import { revalidatePath } from 'next/cache'
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook } from 'payload'
import { isSlugCollection, lastPublishedSlug } from './publishedSlug'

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
  if (collection === 'events' || collection === 'news') safeRevalidate('/arama-indeks.json')
  // Event / news lists and program blocks can sit on any page or event page.
  if (collection === 'events' || collection === 'news') {
    for (const path of BLOCK_HOSTS.filter(isPattern)) revalidateOne(path, true)
  }
}

export const revalidateCollection = (
  collection: string,
): { afterChange: CollectionAfterChangeHook; afterDelete: CollectionAfterDeleteHook } => ({
  afterChange: async ({ doc, previousDoc, context, req }) => {
    if (context?.disableRevalidate) return doc
    const current = doc as SlugDoc & { id: number | string }
    const previous = (previousDoc ?? {}) as SlugDoc
    // A draft save of a never-published doc changes nothing public.
    if (current._status === 'draft' && previous._status !== 'published') return doc

    revalidateDoc(collection, current)
    // `previousDoc` is the latest version (maybe a draft): the public old path is the
    // last *published* slug.
    if (isSlugCollection(collection)) {
      const oldSlug = await lastPublishedSlug(req.payload, collection, current.id, req)
      if (oldSlug && oldSlug !== current.slug) revalidateDoc(collection, { slug: oldSlug })
    }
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
