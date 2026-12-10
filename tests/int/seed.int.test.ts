// @vitest-environment node
import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { getEventBySlug, getPageBySlug, getSiteSettings, listActiveAnnouncements, listNews } from '@/lib/cms'
import { seed, type SeedReport } from '@/seed'

let payload: Payload

const COLLECTIONS = ['pages', 'events', 'news', 'announcements', 'gi-products', 'media', 'documents'] as const
const clean = async () => {
  for (const collection of COLLECTIONS) {
    await payload.delete({ collection, where: { id: { exists: true } }, context: { disableRevalidate: true } })
  }
  await payload.updateGlobal({
    slug: 'site-settings',
    data: { siteName: 'GastroOrdu', logo: null, menu: [], footer: { quickLinks: [] }, contact: { address: null, phone: null, email: null, web: null }, sponsors: [], socials: [] } as never,
    context: { disableRevalidate: true },
  })
}

describe('seed', () => {
  let first: SeedReport
  let second: SeedReport

  beforeAll(async () => {
    payload = await getPayload({ config })
    await clean()
    first = await seed(payload)
    second = await seed(payload)
  }, 300_000)
  afterAll(async () => {
    await clean()
    await payload?.destroy()
  })

  it('creates the migrated content on an empty database', () => {
    expect(first.created.events).toBe(1)
    expect(first.created.pages).toBe(3)
    expect(first.created['gi-products']).toBe(26)
    expect(first.created.news).toBe(3)
    expect(first.created.announcements).toBe(2)
    expect(first.created.documents).toBe(3)
    expect(first.created.media).toBeGreaterThanOrEqual(35)
    expect(first.created['site-settings']).toBe(1)
  })

  it('builds the home page with a hero block first', async () => {
    const home = await getPageBySlug('home')
    expect(home?.layout?.[0]?.blockType).toBe('hero')
    expect(home?.layout?.map((b) => b.blockType)).toEqual([
      'hero',
      'announcements',
      'eventsList',
      'imageText',
      'cardGrid',
      'newsList',
    ])
    expect(await getPageBySlug('lezzetler')).not.toBeNull()
    expect(await getPageBySlug('iletisim')).not.toBeNull()
  })

  it('builds the festival event with the program and the competition block', async () => {
    const event = await getEventBySlug('2026-gastro-ordu-festivali')
    expect(event?.program).toHaveLength(13)
    expect(event?.layout?.some((b) => b.blockType === 'competition' && b.anchor === 'yarisma')).toBe(true)
    expect(event?.startDate?.slice(0, 10)).toBe('2026-07-30')
    expect(event?.endDate?.slice(0, 10)).toBe('2026-07-31')
  })

  it('publishes everything the public site reads', async () => {
    expect((await listNews()).length).toBe(3)
    expect((await listActiveAnnouncements(new Date('2026-07-15T12:00:00+03:00'))).length).toBe(2)
    const settings = await getSiteSettings()
    expect(settings.menu?.map((m) => m.link?.label)).toEqual([
      'Anasayfa',
      'Etkinlikler',
      'Lezzetler',
      'Haberler',
      'İletişim',
    ])
    expect(settings.logo).toBeTruthy()
  })

  it('is idempotent: a second run creates nothing', () => {
    for (const [collection, n] of Object.entries(second.created)) {
      expect(n, collection).toBe(0)
    }
    expect(second.skipped.events).toBe(1)
    expect(second.skipped['gi-products']).toBe(26)
  })

  it('never overwrites edits made after seeding', async () => {
    const home = await getPageBySlug('home')
    await payload.update({
      collection: 'pages',
      id: home!.id,
      data: { title: 'Düzenlenmiş başlık' },
      context: { disableRevalidate: true },
    })
    await seed(payload)
    const after = await payload.findByID({ collection: 'pages', id: home!.id })
    expect(after.title).toBe('Düzenlenmiş başlık')
  })

  it('leaves site settings alone when only contact is filled in', async () => {
    await payload.updateGlobal({
      slug: 'site-settings',
      data: { logo: null, menu: [], footer: { quickLinks: [] }, sponsors: [], socials: [], contact: { address: null, phone: '0 452 000 00 00', email: null, web: null } } as never,
      context: { disableRevalidate: true },
    })
    await seed(payload)
    const after = await payload.findGlobal({ slug: 'site-settings', depth: 0, draft: true })
    expect(after.contact?.phone).toBe('0 452 000 00 00')
    expect(after.menu ?? []).toHaveLength(0)
  })
})
