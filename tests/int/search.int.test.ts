// @vitest-environment node
import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { listSearchEntries } from '@/lib/cms'

let payload: Payload

const clean = async () => {
  for (const collection of ['events', 'news'] as const) await payload.delete({ collection, where: { id: { exists: true } } })
}

const para = (t: string) => ({ type: 'paragraph', children: [{ type: 'text', text: t }] })
const lexical = (...t: string[]) => ({ root: { type: 'root', children: t.map(para) } })

describe('search entries', () => {
  beforeAll(async () => {
    payload = await getPayload({ config })
  })
  beforeEach(clean)
  afterAll(async () => {
    await clean()
    await payload?.destroy()
  })

  it('has published news, with its body text, but not drafts', async () => {
    await payload.create({
      collection: 'news',
      data: { title: 'Pide günü', slug: 'pide-gunu', date: '2026-07-20T09:00:00.000Z', summary: 'Özet', body: lexical('Mısır ekmeği', 'Fındık'), _status: 'published' } as never,
    })
    await payload.create({ collection: 'news', data: { title: 'Gizli', slug: 'gizli', date: '2026-07-21T09:00:00.000Z', _status: 'draft' } as never })
    const entries = await listSearchEntries()
    expect(entries.map((e) => e.title)).toEqual(['Pide günü'])
    expect(entries[0]).toMatchObject({
      kind: 'news',
      href: '/haberler/pide-gunu',
      dateLabel: '20 Temmuz 2026',
      summary: 'Özet',
      text: 'Mısır ekmeği Fındık',
    })
  })

  it('is gone from the index once unpublished', async () => {
    const news = await payload.create({
      collection: 'news',
      data: { title: 'Kalkacak', slug: 'kalkacak', date: '2026-07-20T09:00:00.000Z', _status: 'published' } as never,
    })
    expect(await listSearchEntries()).toHaveLength(1)
    await payload.update({ collection: 'news', id: news.id, data: { _status: 'draft' } as never })
    expect(await listSearchEntries()).toEqual([])
  })

  it('does not show draft changes of a published item', async () => {
    const news = await payload.create({
      collection: 'news',
      data: { title: 'Yayındaki', slug: 'yayindaki', date: '2026-07-20T09:00:00.000Z', _status: 'published' } as never,
    })
    await payload.update({ collection: 'news', id: news.id, draft: true, data: { title: 'Taslak başlık', _status: 'draft' } as never })
    expect((await listSearchEntries()).map((e) => e.title)).toEqual(['Yayındaki'])
  })

  it('has an event with its venue, program and text blocks', async () => {
    await payload.create({
      collection: 'events',
      data: {
        title: 'Hasat Şenliği',
        slug: 'hasat',
        startDate: '2026-07-30T09:00:00.000Z',
        endDate: '2026-07-31T09:00:00.000Z',
        venue: 'Tayfun Gürsoy Parkı',
        program: [{ date: '2026-07-30T09:00:00.000Z', title: 'Açılış konuşması', description: 'Belediye başkanı', location: 'Ana sahne' }],
        layout: [
          { blockType: 'richText', content: lexical('Zeytinyağlı tadımlar') },
          { blockType: 'imageText', content: lexical('Karadeniz mutfağı') },
        ],
        _status: 'published',
      } as never,
    })
    const [e] = await listSearchEntries()
    expect(e).toMatchObject({ kind: 'event', href: '/etkinlikler/hasat', dateLabel: '30–31 Temmuz 2026' })
    for (const word of ['Tayfun Gürsoy Parkı', 'Açılış konuşması', 'Belediye başkanı', 'Ana sahne', 'Zeytinyağlı tadımlar', 'Karadeniz mutfağı']) {
      expect(e.text).toContain(word)
    }
  })

  it('stores composed letters even when the editor typed decomposed ones', async () => {
    await payload.create({
      collection: 'news',
      data: { title: 's\u0327enlik', slug: 'senlik', date: '2026-07-20T09:00:00.000Z', summary: 'c\u0327ay', body: lexical('g\u0306'), _status: 'published' } as never,
    })
    const [e] = await listSearchEntries()
    expect(e).toMatchObject({ title: 'şenlik', summary: 'çay', text: 'ğ' })
  })
})
