// @vitest-environment node
import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { findRedirect } from '@/lib/cms'

let payload: Payload
const PW = 'Gastro2026Ordu'
const FORBIDDEN = { name: 'Forbidden' }
const fieldError = (re: RegExp) => ({
  data: { errors: [{ message: expect.stringMatching(re) }] },
})

const clean = async () => {
  await payload.delete({ collection: 'redirects', where: { id: { exists: true } } })
  await payload.delete({ collection: 'events', where: { id: { exists: true } } })
  await payload.delete({ collection: 'pages', where: { id: { exists: true } } })
  await payload.delete({
    collection: 'users',
    where: { id: { exists: true } },
    context: { allowLastSuperAdminDelete: true },
  })
}

const createEvent = (slug: string, status: 'published' | 'draft' = 'published') =>
  payload.create({
    collection: 'events',
    data: { title: 'Etkinlik', slug, startDate: '2027-06-01', endDate: '2027-06-02', _status: status },
    draft: status === 'draft',
  })

const publishSlug = (id: number, slug: string) =>
  payload.update({ collection: 'events', id, data: { slug, _status: 'published' } })

const allRedirects = async () =>
  (await payload.find({ collection: 'redirects', pagination: false, sort: 'from' })).docs.map(({ from, to, reason }) => ({
    from,
    to,
    reason,
  }))

describe('redirects on slug change', () => {
  beforeAll(async () => {
    payload = await getPayload({ config })
  })
  beforeEach(clean)
  afterAll(async () => {
    await clean()
    await payload?.destroy()
  })

  it('(a) a published event renamed a → b gets a slug-change redirect', async () => {
    const event = await createEvent('a')
    await publishSlug(event.id, 'b')
    expect(await allRedirects()).toEqual([{ from: '/etkinlikler/a', to: '/etkinlikler/b', reason: 'slug-change' }])
    expect(await findRedirect('/etkinlikler/a')).toBe('/etkinlikler/b')
    expect(await findRedirect('/etkinlikler/yok')).toBeNull()
  })

  it('(b) a second rename rewrites the first redirect, so there are no chains', async () => {
    const event = await createEvent('a')
    await publishSlug(event.id, 'b')
    await publishSlug(event.id, 'c')
    const redirects = await allRedirects()
    expect(redirects).toHaveLength(2)
    expect(redirects.map((r) => r.to)).toEqual(['/etkinlikler/c', '/etkinlikler/c'])
  })

  it('(c) renaming back to an old slug deletes the redirect from that slug, so there are no loops', async () => {
    const event = await createEvent('a')
    await publishSlug(event.id, 'b')
    await publishSlug(event.id, 'c')
    await publishSlug(event.id, 'a')
    const redirects = await allRedirects()
    expect(redirects.find((r) => r.from === '/etkinlikler/a')).toBeUndefined()
    expect(redirects).toHaveLength(2)
    for (const r of redirects) {
      expect(r.to).toBe('/etkinlikler/a')
      expect(r.from).not.toBe(r.to)
    }
  })

  it('(d) a rename saved as a draft and published later is compared against the published slug', async () => {
    const event = await createEvent('a')
    await payload.update({ collection: 'events', id: event.id, data: { slug: 'b', _status: 'draft' }, draft: true })
    const published = await payload.update({ collection: 'events', id: event.id, data: { _status: 'published' } })
    expect(published.slug).toBe('b')
    expect(await allRedirects()).toContainEqual({ from: '/etkinlikler/a', to: '/etkinlikler/b', reason: 'slug-change' })
  })

  it('(e) renaming a never-published draft creates no redirect', async () => {
    const event = await createEvent('x', 'draft')
    await payload.update({ collection: 'events', id: event.id, data: { slug: 'y', _status: 'draft' }, draft: true })
    await publishSlug(event.id, 'z')
    expect(await allRedirects()).toEqual([])
  })

  it('(f) the home page is never a redirect source', async () => {
    const home = await payload.create({
      collection: 'pages',
      data: { title: 'Ana sayfa', slug: 'home', _status: 'published' },
    })
    await payload.update({ collection: 'pages', id: home.id, data: { slug: 'ana-sayfa', _status: 'published' } })
    expect(await allRedirects()).toEqual([])
  })

  it('(g) a manual redirect from /admin is rejected in Turkish', async () => {
    await expect(
      payload.create({ collection: 'redirects', data: { from: '/admin', to: '/etkinlikler/a' } }),
    ).rejects.toMatchObject(fieldError(/Yalnızca sayfa, etkinlik veya haber adresleri yönlendirilebilir/))
  })

  it('(h) a manual redirect to an external URL is rejected in Turkish', async () => {
    await expect(
      payload.create({ collection: 'redirects', data: { from: '/eski-sayfa', to: 'https://x.com' } }),
    ).rejects.toMatchObject(fieldError(/Hedef, sitenin içinden bir adres olmalıdır/))
  })

  it('(i) an editor cannot create a redirect; a super admin can', async () => {
    const make = (email: string, role: 'super-admin' | 'editor') =>
      payload.create({ collection: 'users', data: { email, password: PW, name: email, role } })
    const admin = await make('admin@example.com', 'super-admin')
    const editor = await make('ed@example.com', 'editor')
    const data = { from: '/eski-sayfa', to: '/yeni-sayfa' }
    await expect(
      payload.create({ collection: 'redirects', data, user: { ...editor, collection: 'users' }, overrideAccess: false }),
    ).rejects.toMatchObject(FORBIDDEN)
    const created = await payload.create({
      collection: 'redirects',
      data,
      user: { ...admin, collection: 'users' },
      overrideAccess: false,
    })
    expect(created.reason).toBe('manual')
  })

  it('(j) a manual redirect to itself is rejected in Turkish', async () => {
    await expect(
      payload.create({ collection: 'redirects', data: { from: '/kendine', to: '/kendine' } }),
    ).rejects.toMatchObject(fieldError(/eski adresle aynı olamaz/))
  })

  it('(k) a manual redirect to an address that is itself redirected is rejected (no loops, no chains)', async () => {
    await payload.create({ collection: 'redirects', data: { from: '/dongu-a', to: '/dongu-b' } })
    await expect(
      payload.create({ collection: 'redirects', data: { from: '/dongu-b', to: '/dongu-a' } }),
    ).rejects.toMatchObject(fieldError(/döngü oluşturur.*\/dongu-a.*\/dongu-b/))
  })

  it('(k2) a manual redirect into a chain names the final address', async () => {
    await payload.create({ collection: 'redirects', data: { from: '/ara', to: '/son' } })
    await expect(
      payload.create({ collection: 'redirects', data: { from: '/ilk', to: '/ara' } }),
    ).rejects.toMatchObject(fieldError(/zaten başka bir adrese yönlendiriliyor.*doğrudan son adresi yazın: \/son/))
  })

  it('(l) a manual redirect from an address others point at repoints them, so there are no chains', async () => {
    await payload.create({ collection: 'redirects', data: { from: '/zincir-1', to: '/zincir-2' } })
    await payload.create({ collection: 'redirects', data: { from: '/zincir-2', to: '/zincir-3' } })
    expect(await allRedirects()).toEqual([
      { from: '/zincir-1', to: '/zincir-3', reason: 'manual' },
      { from: '/zincir-2', to: '/zincir-3', reason: 'manual' },
    ])
  })

  it('(m) editing a redirect may keep its own address as the target check passes', async () => {
    const r = await payload.create({ collection: 'redirects', data: { from: '/eski', to: '/yeni' } })
    const updated = await payload.update({ collection: 'redirects', id: r.id, data: { to: '/daha-yeni' } })
    expect(updated.to).toBe('/daha-yeni')
  })
})
