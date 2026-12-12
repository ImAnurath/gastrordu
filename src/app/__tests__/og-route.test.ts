// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'

const cms = vi.hoisted(() => ({
  getEventBySlug: vi.fn(),
  getNewsBySlug: vi.fn(),
  getPageBySlug: vi.fn(),
  getSiteSettings: vi.fn(),
}))
vi.mock('@/lib/cms', () => cms)

import { GET } from '../(site)/og/[kind]/[slug]/route'
import { GET as GET_SITE } from '../(site)/og/site/route'

const call = (kind: string, slug: string, qs = '') =>
  GET(new Request(`http://x/og/${kind}/${slug}${qs}`), { params: Promise.resolve({ kind, slug }) })

beforeEach(() => {
  vi.resetAllMocks()
  cms.getSiteSettings.mockResolvedValue({ siteName: 'GastroOrdu' })
  cms.getEventBySlug.mockResolvedValue({
    slug: 'ordu-2027',
    title: 'İkinci Uluslararası Ordu Gastronomi Şenliği',
    startDate: '2027-07-30T00:00:00.000Z',
    endDate: '2027-07-31T00:00:00.000Z',
    venue: 'Boztepe',
  })
})

describe('/og/[kind]/[slug]', () => {
  it('renders a 1200x630 PNG for a published event', async () => {
    const res = await call('etkinlik', 'ordu-2027')
    expect(cms.getEventBySlug).toHaveBeenCalledWith('ordu-2027', { draft: false })
    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toBe('image/png')
    const png = Buffer.from(await res.arrayBuffer())
    expect(png.readUInt32BE(16)).toBe(1200)
    expect(png.readUInt32BE(20)).toBe(630)
  })
  it('returns 404 for an unknown kind or an unpublished/unknown slug', async () => {
    expect((await call('x', 'a')).status).toBe(404)
    cms.getEventBySlug.mockResolvedValue(null)
    expect((await call('etkinlik', 'yok')).status).toBe(404)
    cms.getNewsBySlug.mockResolvedValue(null)
    expect((await call('haber', 'yok')).status).toBe(404)
    cms.getPageBySlug.mockResolvedValue(null)
    expect((await call('sayfa', 'yok')).status).toBe(404)
    expect(cms.getNewsBySlug).toHaveBeenCalledWith('yok', { draft: false })
  })
  it('is cached long-term when versioned', async () => {
    expect((await call('etkinlik', 'ordu-2027', '?v=1')).headers.get('cache-control')).toContain('immutable')
    const plain = (await call('etkinlik', 'ordu-2027')).headers.get('cache-control')
    expect(plain).toContain('max-age=3600')
    expect(plain).not.toContain('immutable')
  })
  it('renders a news item and a page', async () => {
    cms.getNewsBySlug.mockResolvedValue({ slug: 'n', title: 'Şenlik başladı', date: '2027-07-30T00:00:00.000Z' })
    cms.getPageBySlug.mockResolvedValue({ slug: 'p', title: 'Hakkımızda' })
    expect((await call('haber', 'n')).status).toBe(200)
    expect((await call('sayfa', 'p')).status).toBe(200)
  })
})

describe('/og/site', () => {
  it('renders the site card', async () => {
    const res = await GET_SITE(new Request('http://x/og/site'))
    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toBe('image/png')
  })
})

describe('asset loading', () => {
  it('retries after a failed load instead of failing forever', async () => {
    vi.resetModules()
    const real = await vi.importActual<typeof import('node:fs/promises')>('node:fs/promises')
    const readFile = vi.fn(real.readFile).mockRejectedValueOnce(new Error('ENOENT'))
    vi.doMock('node:fs/promises', () => ({ ...real, readFile }))
    const { GET: fresh } = await import('../(site)/og/site/route')
    cms.getSiteSettings.mockResolvedValue({ siteName: 'GastroOrdu' })
    await expect(fresh(new Request('http://x/og/site'))).rejects.toThrow('ENOENT')
    expect((await fresh(new Request('http://x/og/site'))).status).toBe(200)
    vi.doUnmock('node:fs/promises')
  })
})
