// @vitest-environment node
import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

let payload: Payload
const FORBIDDEN = { name: 'Forbidden' }
const PW = 'Gastro2026Ordu'
// 1x1 PNG
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  'base64',
)
const PDF = Buffer.from('%PDF-1.4\n1 0 obj<<>>endobj\nxref\n0 1\ntrailer<<>>\nstartxref\n0\n%%EOF\n')

type Slug = 'pages' | 'events' | 'news' | 'announcements' | 'gi-products' | 'media' | 'documents' | 'users'
type Row = {
  slug: Slug
  data: Record<string, unknown>
  file?: { data: Buffer; mimetype: string; name: string; size: number }
  patch: Record<string, unknown>
}

const created: { slug: Slug; id: number | string }[] = []
let seq = 0
const seeded = async (row: Row) => {
  // Slugs are unique per collection: never reuse one across the seeded docs.
  const data = typeof row.data.slug === 'string' ? { ...row.data, slug: `${row.data.slug}-${++seq}` } : row.data
  const doc = await payload.create({
    collection: row.slug,
    data: data as never,
    file: row.file,
    overrideAccess: true,
  })
  created.push({ slug: row.slug, id: doc.id })
  return doc
}

const ROWS: Row[] = [
  { slug: 'pages', data: { title: 'Anon Page', slug: 'anon-page', _status: 'published' }, patch: { title: 'x' } },
  {
    slug: 'events',
    data: { title: 'Anon Event', slug: 'anon-event', startDate: '2030-01-01', endDate: '2030-01-02', _status: 'published' },
    patch: { title: 'x' },
  },
  {
    slug: 'news',
    data: { title: 'Anon News', slug: 'anon-news', date: '2030-01-01', _status: 'published' },
    patch: { title: 'x' },
  },
  { slug: 'announcements', data: { title: 'Anon Ann', _status: 'published' }, patch: { title: 'x' } },
  { slug: 'gi-products', data: {
      name: 'Anon GI',
      type: 'Menşe Adı',
      status: 'Tescilli',
      group: 'Yöresel Yemekler',
      _status: 'published',
    }, patch: { name: 'x' } },
  {
    slug: 'media',
    data: { alt: 'anon' },
    file: { data: PNG, mimetype: 'image/png', name: 'anon-access.png', size: PNG.length },
    patch: { alt: 'x' },
  },
  {
    slug: 'documents',
    data: { title: 'Anon Doc' },
    file: { data: PDF, mimetype: 'application/pdf', name: 'anon-access.pdf', size: PDF.length },
    patch: { title: 'x' },
  },
  {
    slug: 'users',
    data: { email: 'anon-target@example.com', password: PW, name: 'Target', role: 'editor' },
    patch: { name: 'x' },
  },
]

describe('anonymous write access is forbidden', () => {
  beforeAll(async () => {
    payload = await getPayload({ config })
    // A super admin must exist so anonymous user create is not the first-user flow.
    created.push({
      slug: 'users',
      id: (
        await payload.create({
          collection: 'users',
          data: { email: 'anon-guard-admin@example.com', password: PW, name: 'Admin', role: 'super-admin' },
        })
      ).id,
    })
  })
  afterAll(async () => {
    for (const { slug, id } of created.reverse()) {
      await payload
        .delete({ collection: slug, id, context: { allowLastSuperAdminDelete: true } })
        .catch(() => undefined)
    }
    await payload?.destroy()
  })

  describe.each(ROWS)('$slug', (row) => {
    // users: anonymous create is only allowed on an empty install, which is covered in users tests.
    it('cannot create', async () => {
      await expect(
        payload.create({
          collection: row.slug,
          data: { ...row.data, ...(row.slug === 'users' ? { email: 'anon-new@example.com' } : {}) } as never,
          file: row.file,
          overrideAccess: false,
        }),
      ).rejects.toMatchObject(FORBIDDEN)
    })

    it('cannot update', async () => {
      const doc = await seeded({
        ...row,
        data: { ...row.data, ...(row.slug === 'users' ? { email: 'anon-upd@example.com' } : {}) },
        file: row.file && { ...row.file, name: `upd-${row.file.name}` },
      })
      await expect(
        payload.update({ collection: row.slug, id: doc.id, data: row.patch as never, overrideAccess: false }),
      ).rejects.toMatchObject(FORBIDDEN)
    })

    it('cannot delete', async () => {
      const doc = await seeded({
        ...row,
        data: { ...row.data, ...(row.slug === 'users' ? { email: 'anon-del@example.com' } : {}) },
        file: row.file && { ...row.file, name: `del-${row.file.name}` },
      })
      await expect(
        payload.delete({ collection: row.slug, id: doc.id, overrideAccess: false }),
      ).rejects.toMatchObject(FORBIDDEN)
      const still = await payload.findByID({ collection: row.slug, id: doc.id, overrideAccess: true, depth: 0 })
      expect(still.id).toBe(doc.id)
    })
  })

  it('cannot update the site-settings global', async () => {
    await expect(
      payload.updateGlobal({ slug: 'site-settings', data: { siteName: 'Hacked' }, overrideAccess: false }),
    ).rejects.toMatchObject(FORBIDDEN)
  })

  it('cannot read page versions', async () => {
    const page = await seeded(ROWS[0])
    await expect(payload.findVersions({ collection: 'pages', overrideAccess: false })).rejects.toMatchObject(FORBIDDEN)
    await expect(
      payload.findVersions({ collection: 'pages', where: { parent: { equals: page.id } }, overrideAccess: false }),
    ).rejects.toMatchObject(FORBIDDEN)
  })

  it('serves only the published site-settings to anonymous readers, even with draft=true', async () => {
    await payload.updateGlobal({ slug: 'site-settings', data: { siteName: 'Yayinda', _status: 'published' } })
    await payload.updateGlobal({
      slug: 'site-settings',
      data: { siteName: 'Taslak', _status: 'draft' },
      draft: true,
    })
    try {
      for (const draft of [true, false]) {
        const g = await payload.findGlobal({ slug: 'site-settings', draft, overrideAccess: false, depth: 0 })
        expect(g.siteName).toBe('Yayinda')
      }
    } finally {
      await payload.updateGlobal({ slug: 'site-settings', data: { siteName: 'GastroOrdu', _status: 'published' } })
    }
  })
})
