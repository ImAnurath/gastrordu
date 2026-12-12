import type { Payload, TypedUser } from 'payload'
import { istanbulDay } from '../../../lib/events'

export type DraftCollection = 'pages' | 'events' | 'news' | 'announcements'

export type DraftItem = {
  collection: DraftCollection
  id: number
  title: string
  updatedAt: string
  editor: string | null
}

export const DRAFT_COLLECTIONS: DraftCollection[] = ['pages', 'events', 'news', 'announcements']

/**
 * Editors and super admins may read every content collection, but the queries still run as
 * the logged-in user (`overrideAccess: false`) so a future tighter rule is respected here too.
 * Without a user (scripts, int tests) the local API default applies.
 */
const asUser = (user?: TypedUser | null) => (user ? { user, overrideAccess: false } : {})

// Version rows are small: only what the cards show.
const VERSION_SELECT = {
  parent: true,
  updatedAt: true,
  version: { title: true, _status: true, updatedBy: true, updatedAt: true },
} as const

type VersionRow = {
  parent?: unknown
  updatedAt?: string
  version?: { title?: string | null; _status?: string | null; updatedBy?: unknown; updatedAt?: string }
}

const idOf = (v: unknown): number | null => {
  if (typeof v === 'number') return v
  if (v && typeof v === 'object' && 'id' in v && typeof (v as { id: unknown }).id === 'number') {
    return (v as { id: number }).id
  }
  return null
}

/** A row before the editor's name is looked up. */
type UnnamedItem = Omit<DraftItem, 'editor'> & { updatedBy: number | null }

const toItem = (collection: DraftCollection, row: VersionRow): UnnamedItem | null => {
  const id = idOf(row.parent)
  if (id === null) return null
  const updatedAt = row.version?.updatedAt ?? row.updatedAt ?? ''
  return {
    collection,
    id,
    title: row.version?.title?.trim() || 'Başlıksız',
    updatedAt,
    updatedBy: idOf(row.version?.updatedBy),
  }
}

const newestFirst = (a: { updatedAt: string }, b: { updatedAt: string }) =>
  new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()

/** Adds who last edited each item: one users query for the whole list, none when nobody is recorded. */
async function withEditors(payload: Payload, items: UnnamedItem[], user?: TypedUser | null): Promise<DraftItem[]> {
  const ids = [...new Set(items.map((i) => i.updatedBy).filter((x): x is number => x !== null))]
  const names = new Map<number, string>()
  if (ids.length > 0) {
    const users = await payload.find({
      collection: 'users',
      where: { id: { in: ids } },
      limit: ids.length,
      depth: 0,
      pagination: false,
      select: { name: true, email: true },
      ...asUser(user),
    })
    for (const u of users.docs) {
      const label = u.name?.trim() || u.email
      if (label) names.set(u.id, label)
    }
  }
  return items.map(({ updatedBy, ...item }) => ({
    ...item,
    editor: updatedBy !== null ? (names.get(updatedBy) ?? null) : null,
  }))
}

export async function upcomingEvents(payload: Payload, now: Date, user?: TypedUser | null) {
  // Events are day-based; "today" (in Istanbul, UTC+3, no DST) is not yet over when endDate is at
  // or after the start of today. Same rule as isPastEvent on the site.
  const startOfToday = new Date(`${istanbulDay(now)}T00:00:00+03:00`)
  const res = await payload.find({
    collection: 'events',
    where: {
      and: [{ _status: { equals: 'published' } }, { endDate: { greater_than_equal: startOfToday.toISOString() } }],
    },
    sort: 'startDate',
    limit: 3,
    depth: 0,
    pagination: false,
    select: { title: true, startDate: true, endDate: true },
    ...asUser(user),
  })
  return res.docs.map((d) => ({ id: d.id, title: d.title, startDate: d.startDate, endDate: d.endDate }))
}

/**
 * Docs whose newest version is an unpublished draft: never-published docs and published docs
 * with newer draft changes. A published doc has `latest` version `_status: published`, so it drops out.
 */
export async function pendingDrafts(payload: Payload, user?: TypedUser | null): Promise<DraftItem[]> {
  const perCollection = await Promise.all(
    DRAFT_COLLECTIONS.map(async (collection) => {
      const res = await payload.findVersions({
        collection,
        where: { and: [{ latest: { equals: true } }, { 'version._status': { equals: 'draft' } }] },
        sort: '-updatedAt',
        limit: 5,
        depth: 0,
        pagination: false,
        select: VERSION_SELECT,
        ...asUser(user),
      } as never)
      return (res.docs as VersionRow[]).map((r) => toItem(collection, r))
    }),
  )
  const items = perCollection
    .flat()
    .filter((x): x is NonNullable<typeof x> => x !== null)
    .sort(newestFirst)
    .slice(0, 5)
  return withEditors(payload, items, user)
}

export async function recentChanges(payload: Payload, user?: TypedUser | null): Promise<DraftItem[]> {
  const perCollection = await Promise.all(
    DRAFT_COLLECTIONS.map(async (collection) => {
      const res = await payload.findVersions({
        collection,
        sort: '-updatedAt',
        limit: 8,
        depth: 0,
        pagination: false,
        select: VERSION_SELECT,
        ...asUser(user),
      } as never)
      return (res.docs as VersionRow[]).map((r) => toItem(collection, r))
    }),
  )
  const items = perCollection
    .flat()
    .filter((x): x is NonNullable<typeof x> => x !== null)
    .sort(newestFirst)
    .slice(0, 8)
  return withEditors(payload, items, user)
}

/** Super-admin only: the caller must not run this for other roles. */
export async function newErrorReports(payload: Payload, user?: TypedUser | null) {
  const res = await payload.find({
    collection: 'error-reports',
    where: { status: { equals: 'yeni' } },
    sort: '-lastSeen',
    limit: 3,
    depth: 0,
    select: { path: true, count: true, lastSeen: true },
    ...asUser(user),
  })
  return {
    count: res.totalDocs,
    latest: res.docs.map((d) => ({
      id: d.id,
      path: d.path,
      count: d.count ?? 1,
      lastSeen: d.lastSeen ?? '',
    })),
  }
}
