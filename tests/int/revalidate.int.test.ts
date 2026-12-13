// @vitest-environment node
import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

const { revalidatePath } = vi.hoisted(() => ({ revalidatePath: vi.fn() }))
vi.mock('next/cache', async (original) => ({ ...(await original<typeof import('next/cache')>()), revalidatePath }))

let payload: Payload

const clean = () => payload.delete({ collection: 'news', where: { id: { exists: true } } })
const createNews = (slug: string, _status: 'draft' | 'published') =>
  payload.create({ collection: 'news', data: { title: slug, slug, date: '2026-07-20T09:00:00.000Z', _status } })
const paths = () => revalidatePath.mock.calls.map(([path]) => path)

describe('refreshing public pages on unpublish', () => {
  beforeAll(async () => {
    payload = await getPayload({ config })
  })
  beforeEach(async () => {
    await clean()
    revalidatePath.mockClear()
  })
  afterAll(async () => {
    await clean()
    await payload?.destroy()
  })

  it('live, then a saved draft with another address, then unpublish', async () => {
    const { id } = await createNews('yayinda', 'published')
    revalidatePath.mockClear()
    await payload.update({ collection: 'news', id, draft: true, data: { title: 'Yeni', slug: 'yeni-adres', _status: 'draft' } })
    expect(paths()).toEqual([]) // the live page did not change
    await payload.update({ collection: 'news', id, data: { _status: 'draft' } })
    expect(paths()).toEqual(expect.arrayContaining(['/', '/haberler', '/haberler/yayinda', '/sitemap.xml', '/arama-indeks.json']))
  })

  it('bulk unpublish refreshes the live one of two documents', async () => {
    const live = await createNews('yayinda', 'published')
    const never = await createNews('taslak', 'draft')
    await payload.update({ collection: 'news', id: live.id, draft: true, data: { title: 'Yeni', _status: 'draft' } })
    revalidatePath.mockClear()
    const { errors } = await payload.update({ collection: 'news', where: { id: { in: [live.id, never.id] } }, data: { _status: 'draft' } })
    expect(errors).toEqual([])
    expect(paths()).toContain('/haberler/yayinda')
    expect(paths()).not.toContain('/haberler/taslak')
  })
})
