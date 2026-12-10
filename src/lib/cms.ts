// Task 6 stub: signatures follow Task 7's interface list. Task 7 replaces the
// bodies (and adds `import 'server-only'`, which is deliberately absent here so
// the pure Views and their unit tests can import the block modules).
import type { Payload } from 'payload'
import type { Announcement, Event, GiProduct, News, Page, SiteSetting } from '@/payload-types'

const notImplemented = (): never => {
  throw new Error('not implemented')
}

export async function getPayloadClient(): Promise<Payload> {
  return notImplemented()
}
export async function getSiteSettings(): Promise<SiteSetting> {
  return notImplemented()
}
export async function getPageBySlug(_slug: string, _opts?: { draft?: boolean }): Promise<Page | null> {
  return notImplemented()
}
export async function getEventBySlug(_slug: string, _opts?: { draft?: boolean }): Promise<Event | null> {
  return notImplemented()
}
export async function getNewsBySlug(_slug: string, _opts?: { draft?: boolean }): Promise<News | null> {
  return notImplemented()
}
export async function listEvents(_opts: {
  mode: 'upcoming' | 'past' | 'featured' | 'all'
  limit?: number
  now?: Date
}): Promise<Event[]> {
  return notImplemented()
}
export async function listNews(_opts?: { limit?: number }): Promise<News[]> {
  return notImplemented()
}
export async function listActiveAnnouncements(_now?: Date): Promise<Announcement[]> {
  return notImplemented()
}
export async function listGiProducts(): Promise<GiProduct[]> {
  return notImplemented()
}
export async function listAllSlugs(_collection: 'pages' | 'events' | 'news'): Promise<string[]> {
  return notImplemented()
}
