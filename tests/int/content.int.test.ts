// @vitest-environment node
import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'

let payload: Payload
const PW = 'Gastro2026Ordu'

describe('content model', () => {
  beforeAll(async () => {
    payload = await getPayload({ config })
  })
  beforeEach(async () => {
    await payload.delete({ collection: 'pages', where: { id: { exists: true } } })
    await payload.delete({ collection: 'events', where: { id: { exists: true } } })
    await payload.delete({
      collection: 'users',
      where: { id: { exists: true } },
      context: { allowLastSuperAdminDelete: true },
    })
  })
  afterAll(async () => {
    await payload.delete({ collection: 'pages', where: { id: { exists: true } } })
    await payload.delete({ collection: 'events', where: { id: { exists: true } } })
    await payload.delete({
      collection: 'users',
      where: { id: { exists: true } },
      context: { allowLastSuperAdminDelete: true },
    })
    await payload?.destroy()
  })

  it('rejects a reserved page slug', async () => {
    await expect(
      payload.create({
        collection: 'pages',
        data: { title: 'Program', slug: 'program', _status: 'published' },
      }),
    ).rejects.toThrow()
  })

  it('allows the home slug on pages and derives slugs from titles', async () => {
    const home = await payload.create({
      collection: 'pages',
      data: { title: 'Ana Sayfa', slug: 'home', _status: 'published' },
    })
    expect(home.slug).toBe('home')
    const auto = await payload.create({
      collection: 'pages',
      data: { title: 'Ordu Yöresel Şölen İçin', _status: 'published' } as never,
    })
    expect(auto.slug).toBe('ordu-yoresel-solen-icin')
  })

  it('rejects an event ending before it starts', async () => {
    await expect(
      payload.create({
        collection: 'events',
        data: {
          title: 'Ters',
          startDate: '2026-07-31T00:00:00.000Z',
          endDate: '2026-07-30T00:00:00.000Z',
          slug: 'ters',
          _status: 'published',
        },
      }),
    ).rejects.toThrow(/Bitiş tarihi|endDate|geçersiz|invalid/i)
  })

  it('hides draft pages from anonymous readers', async () => {
    await payload.create({
      collection: 'pages',
      data: { title: 'Taslak', slug: 'taslak', _status: 'draft' },
    })
    const res = await payload.find({ collection: 'pages', overrideAccess: false })
    expect(res.docs).toHaveLength(0)
  })

  it('sets updatedBy from the creating user', async () => {
    const user = await payload.create({
      collection: 'users',
      data: { email: 'ed@example.com', password: PW, name: 'Ed', role: 'super-admin' },
    })
    const page = await payload.create({
      collection: 'pages',
      data: { title: 'Sayfa', slug: 'sayfa', _status: 'published' },
      user: { ...user, collection: 'users' },
    })
    const updatedBy = typeof page.updatedBy === 'object' ? page.updatedBy?.id : page.updatedBy
    expect(updatedBy).toBe(user.id)
  })
})
