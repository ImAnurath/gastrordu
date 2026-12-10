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
})
