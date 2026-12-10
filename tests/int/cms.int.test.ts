// @vitest-environment node
import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import {
  getEventBySlug,
  getNewsBySlug,
  getPageBySlug,
  getSiteSettings,
  listActiveAnnouncements,
  listAllSlugs,
  listEvents,
  listNews,
} from '@/lib/cms'

let payload: Payload

const COLLECTIONS = ['pages', 'events', 'news', 'announcements'] as const
const clean = async () => {
  for (const collection of COLLECTIONS) {
    await payload.delete({ collection, where: { id: { exists: true } } })
  }
}

const event = (slug: string, start: string, end: string, extra: Record<string, unknown> = {}) =>
  payload.create({
    collection: 'events',
    data: { title: slug, slug, startDate: start, endDate: end, _status: 'published', ...extra } as never,
  })

describe('cms data layer', () => {
  beforeAll(async () => {
    payload = await getPayload({ config })
  })
  beforeEach(clean)
  afterAll(async () => {
    await clean()
    await payload?.destroy()
  })

  it('draft-only page is not public', async () => {
    await payload.create({ collection: 'pages', data: { title: 'Taslak', slug: 'taslak', _status: 'draft' } })
    expect(await getPageBySlug('taslak')).toBeNull()
    // even when draft is requested outside Next draft mode
    expect(await getPageBySlug('taslak', { draft: true })).toBeNull()
    expect(await listAllSlugs('pages')).not.toContain('taslak')
  })

  it('published page with a newer draft returns the published version', async () => {
    const page = await payload.create({
      collection: 'pages',
      data: { title: 'Yayındaki başlık', slug: 'hakkinda', _status: 'published' },
    })
    await payload.update({ collection: 'pages', id: page.id, draft: true, data: { title: 'Taslak başlık', _status: 'draft' } })
    expect((await getPageBySlug('hakkinda'))?.title).toBe('Yayındaki başlık')
    expect(await listAllSlugs('pages')).toEqual(['hakkinda'])
  })

  it('draft-only events and news are not public either', async () => {
    await payload.create({
      collection: 'events',
      data: { title: 'Gizli', slug: 'gizli', startDate: '2027-01-01T09:00:00.000Z', endDate: '2027-01-02T09:00:00.000Z', _status: 'draft' } as never,
    })
    await payload.create({
      collection: 'news',
      data: { title: 'Gizli haber', slug: 'gizli-haber', date: '2026-07-01T09:00:00.000Z', _status: 'draft' } as never,
    })
    expect(await getEventBySlug('gizli')).toBeNull()
    expect(await getNewsBySlug('gizli-haber')).toBeNull()
    expect(await listEvents({ mode: 'all' })).toEqual([])
    expect(await listNews()).toEqual([])
  })

  it('splits past and upcoming events around now (Istanbul end-of-day)', async () => {
    const now = new Date('2026-07-31T20:00:00+03:00')
    await event('gecen-yil', '2025-07-30T09:00:00.000Z', '2025-07-31T09:00:00.000Z')
    await event('bahar', '2026-05-01T09:00:00.000Z', '2026-05-02T09:00:00.000Z')
    await event('bugun-bitiyor', '2026-07-30T09:00:00.000Z', '2026-07-31T09:00:00.000Z')
    await event('kis', '2026-12-20T09:00:00.000Z', '2026-12-21T09:00:00.000Z', { featured: true })

    const past = await listEvents({ mode: 'past', now })
    expect(past.map((e) => e.slug)).toEqual(['bahar', 'gecen-yil'])

    const upcoming = await listEvents({ mode: 'upcoming', now })
    expect(upcoming.map((e) => e.slug)).toEqual(['bugun-bitiyor', 'kis'])

    expect((await listEvents({ mode: 'upcoming', now, limit: 1 })).map((e) => e.slug)).toEqual(['bugun-bitiyor'])
    expect((await listEvents({ mode: 'featured', now })).map((e) => e.slug)).toEqual(['kis'])
    expect(await listEvents({ mode: 'all', now })).toHaveLength(4)
  })

  it('listNews({ limit: 1 }) returns the newest', async () => {
    for (const [slug, date] of [
      ['eski', '2026-06-01T09:00:00.000Z'],
      ['yeni', '2026-07-20T09:00:00.000Z'],
      ['orta', '2026-07-01T09:00:00.000Z'],
    ]) {
      await payload.create({ collection: 'news', data: { title: slug, slug, date, _status: 'published' } as never })
    }
    expect((await listNews({ limit: 1 })).map((n) => n.slug)).toEqual(['yeni'])
    expect((await listNews()).map((n) => n.slug)).toEqual(['yeni', 'orta', 'eski'])
  })

  it('lists only active announcements', async () => {
    const now = new Date()
    const day = 24 * 60 * 60 * 1000
    for (const [title, deadline] of [
      ['acik', new Date(now.getTime() + day).toISOString()],
      ['yeni-bitti', new Date(now.getTime() - day).toISOString()],
      ['cok-eski', new Date(now.getTime() - 60 * day).toISOString()],
      ['suresiz', null],
    ] as const) {
      await payload.create({ collection: 'announcements', data: { title, deadline, _status: 'published' } as never })
    }
    const titles = (await listActiveAnnouncements(now)).map((a) => a.title).sort()
    expect(titles).toEqual(['acik', 'suresiz', 'yeni-bitti'])
  })

  it('populates internal link references (depth >= 1)', async () => {
    const target = await payload.create({ collection: 'pages', data: { title: 'Hedef', slug: 'hedef', _status: 'published' } })
    await payload.create({
      collection: 'announcements',
      data: {
        title: 'Bağlantılı',
        _status: 'published',
        link: { type: 'internal', reference: { relationTo: 'pages', value: target.id }, label: 'Git' },
      } as never,
    })
    const [a] = await listActiveAnnouncements()
    expect(a.link?.reference?.value).toMatchObject({ slug: 'hedef' })
  })

  it('site settings resolve even before anything was saved', async () => {
    const settings = await getSiteSettings()
    expect(settings).toBeTruthy()
  })
})
