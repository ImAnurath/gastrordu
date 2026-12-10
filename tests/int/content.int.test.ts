// @vitest-environment node
import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'

let payload: Payload
const PW = 'Gastro2026Ordu'
const fieldError = (re: RegExp) => ({
  data: { errors: [{ message: expect.stringMatching(re) }] },
})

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
    ).rejects.toMatchObject(fieldError(/sistem tarafından kullanılıyor/))
  })

  // Payload runs custom field validators on draft saves too (only `required` is relaxed),
  // so a reserved slug can never reach a draft, let alone be published.
  it('rejects a reserved slug on a draft and on update', async () => {
    await expect(
      payload.create({
        collection: 'pages',
        data: { title: 'Program', slug: 'program', _status: 'draft' },
      }),
    ).rejects.toMatchObject(fieldError(/sistem tarafından kullanılıyor/))
    const draft = await payload.create({
      collection: 'pages',
      data: { title: 'Program', slug: 'programim', _status: 'draft' },
    })
    await expect(
      payload.update({
        collection: 'pages',
        id: draft.id,
        data: { slug: 'program', _status: 'published' },
      }),
    ).rejects.toMatchObject(fieldError(/sistem tarafından kullanılıyor/))
  })

  it('reports a duplicate slug in Turkish (publish and draft)', async () => {
    await payload.create({
      collection: 'pages',
      data: { title: 'A', slug: 'ayni', _status: 'published' },
    })
    await expect(
      payload.create({
        collection: 'pages',
        data: { title: 'B', slug: 'ayni', _status: 'published' },
      }),
    ).rejects.toMatchObject(fieldError(/Bu web adresi başka bir kayıtta kullanılıyor/))
    await expect(
      payload.create({
        collection: 'pages',
        data: { title: 'B', slug: 'ayni', _status: 'draft' },
      }),
    ).rejects.toMatchObject(fieldError(/Bu web adresi başka bir kayıtta kullanılıyor/))
  })

  it('keeps the slug when only the title is updated', async () => {
    const page = await payload.create({
      collection: 'pages',
      data: { title: 'Eski Başlık', slug: 'sabit', _status: 'published' },
    })
    const updated = await payload.update({
      collection: 'pages',
      id: page.id,
      data: { title: 'Yeni Başlık' },
    })
    expect(updated.slug).toBe('sabit')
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
    ).rejects.toMatchObject(fieldError(/Bitiş tarihi başlangıç tarihinden önce olamaz/))
  })

  it('rejects an empty social url when publishing site settings', async () => {
    await expect(
      payload.updateGlobal({
        slug: 'site-settings',
        data: { socials: [{ platform: 'instagram', url: '' }], _status: 'published' },
      }),
    ).rejects.toMatchObject(fieldError(/Bu alan zorunludur/))
  })

  it('rejects an external link without url when publishing', async () => {
    await expect(
      payload.updateGlobal({
        slug: 'site-settings',
        data: { menu: [{ link: { type: 'external', url: '', label: 'X' } }], _status: 'published' },
      }),
    ).rejects.toMatchObject(fieldError(/Bu alan zorunludur/))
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
