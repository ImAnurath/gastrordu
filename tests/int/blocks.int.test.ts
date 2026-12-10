// @vitest-environment node
import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'

let payload: Payload
const clean = () => payload.delete({ collection: 'pages', where: { id: { exists: true } } })

const lexical = (text: string) => ({
  root: {
    type: 'root',
    version: 1,
    direction: 'ltr',
    format: '',
    indent: 0,
    children: [
      {
        type: 'paragraph',
        version: 1,
        direction: 'ltr',
        format: '',
        indent: 0,
        children: [{ type: 'text', version: 1, text, format: 0, detail: 0, mode: 'normal', style: '' }],
      },
    ],
  },
})

describe('layout blocks', () => {
  beforeAll(async () => {
    payload = await getPayload({ config })
  })
  beforeEach(async () => {
    await clean()
  })
  afterAll(async () => {
    await clean()
    await payload?.destroy()
  })

  it('saves a page containing every presentation block type', async () => {
    const page = await payload.create({
      collection: 'pages',
      data: {
        title: 'Blok testi',
        slug: 'blok-testi',
        _status: 'published',
        layout: [
          { blockType: 'hero', variant: 'split', title: 'Başlık', badge: { line1: '30–31' }, anchor: 'giris' },
          { blockType: 'richText', width: 'narrow' as const, content: lexical('Merhaba') },
          { blockType: 'imageText', title: 'Hakkında', imagePosition: 'left', background: 'sand' },
          { blockType: 'stats', items: [{ value: '2', label: 'Gün' }] },
          { blockType: 'cardGrid', style: 'numbered', cards: [{ title: 'Kart' }] },
          { blockType: 'gallery', source: 'selected', images: [] },
          { blockType: 'collage', title: 'Festivalde Neler Var?', labels: [{ label: 'Konser' }] },
          { blockType: 'video', source: 'link', url: 'https://youtu.be/abc123' },
          { blockType: 'cta', title: 'Gelin', background: 'coral' },
        ],
      } as never,
    })
    expect(page.layout?.map((b) => b.blockType)).toEqual([
      'hero', 'richText', 'imageText', 'stats', 'cardGrid', 'gallery', 'collage', 'video', 'cta',
    ])
  })

  it('rejects a non-embeddable video URL and a malformed anchor', async () => {
    const make = (block: object) =>
      payload.create({
        collection: 'pages',
        data: { title: 'X', slug: 'x', _status: 'published', layout: [block] } as never,
      })
    await expect(make({ blockType: 'video', source: 'link', url: 'https://evil.example/x' })).rejects.toThrow()
    await expect(make({ blockType: 'cta', title: 'T', anchor: 'Bad Anchor!' })).rejects.toThrow()
  })

  it('saves a page containing every data block type', async () => {
    const event = await payload.create({
      collection: 'events',
      data: { title: 'Blok Etkinliği', slug: 'blok-etkinligi', startDate: '2026-07-30T12:00:00.000Z', endDate: '2026-07-31T12:00:00.000Z', _status: 'published' } as never,
    })
    const ann = await payload.create({ collection: 'announcements', data: { title: 'Duyuru', _status: 'published' } as never })
    try {
      const page = await payload.create({
        collection: 'pages',
        data: {
          title: 'Veri blokları',
          slug: 'veri-bloklari',
          _status: 'published',
          layout: [
            { blockType: 'eventsList', title: 'Etkinlikler', mode: 'all', limit: 4 },
            { blockType: 'newsList', limit: 0, showMoreLink: true },
            { blockType: 'announcements', mode: 'selected', items: [ann.id] },
            { blockType: 'program', event: event.id },
            { blockType: 'giProducts', title: 'Lezzetler', intro: 'Giriş' },
            {
              blockType: 'competition',
              title: 'Yarışma',
              categories: [{ text: 'Ana yemek' }],
              prizes: [{ rank: 'Birinci', prize: '10.000 ₺' }],
              rules: [{ text: 'Kural' }],
              application: { deadline: '2026-07-24T20:59:59.000Z', officialSource: 'https://ordu.ktb.gov.tr' },
            },
            { blockType: 'documentList', title: 'Belgeler', documents: [] },
            { blockType: 'contactMap', showContact: true, mapEmbedUrl: '' },
          ],
        } as never,
      })
      expect(page.layout?.map((b) => b.blockType)).toEqual([
        'eventsList', 'newsList', 'announcements', 'program', 'giProducts', 'competition', 'documentList', 'contactMap',
      ])
    } finally {
      await payload.delete({ collection: 'events', where: { id: { exists: true } } })
      await payload.delete({ collection: 'announcements', where: { id: { exists: true } } })
    }
  })

  it('contactMap accepts a pasted iframe snippet (extracting src) and rejects other URLs', async () => {
    const make = (mapEmbedUrl: string) =>
      payload.create({
        collection: 'pages',
        data: { title: 'Harita', slug: 'harita', _status: 'published', layout: [{ blockType: 'contactMap', mapEmbedUrl }] } as never,
      })
    const src = 'https://www.google.com/maps/embed?pb=!1m18&hl=tr'
    const page = await make(`<iframe src="${src.replace('&', '&amp;')}" width="600" loading="lazy"></iframe>`)
    expect((page.layout?.[0] as { mapEmbedUrl?: string }).mapEmbedUrl).toBe(src)
    await expect(make('https://evil.example/maps/embed')).rejects.toThrow()
    await expect(
      payload.create({
        collection: 'pages',
        data: {
          title: 'K', slug: 'k', _status: 'published',
          layout: [{ blockType: 'competition', title: 'Y', application: { officialSource: 'javascript:alert(1)' } }],
        } as never,
      }),
    ).rejects.toThrow()
  })
})
