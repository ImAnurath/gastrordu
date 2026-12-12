import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Dashboard } from '../Dashboard'

type Fixtures = {
  events?: unknown[]
  versions?: Record<string, unknown[]>
  users?: unknown[]
  reports?: unknown[]
  reportCount?: number
  failEvents?: boolean
}

const NOW = Date.now()
const ago = (ms: number) => new Date(NOW - ms).toISOString()

const fakePayload = (f: Fixtures = {}) => {
  const find = vi.fn(async (args: { collection: string; where?: { slug?: unknown } }) => {
    if (args.collection === 'events') {
      if (f.failEvents) throw new Error('db down')
      return { docs: f.events ?? [], totalDocs: (f.events ?? []).length }
    }
    if (args.collection === 'users') return { docs: f.users ?? [] }
    if (args.collection === 'error-reports') return { docs: f.reports ?? [], totalDocs: f.reportCount ?? (f.reports ?? []).length }
    if (args.collection === 'pages') return { docs: [{ id: 7 }] }
    return { docs: [] }
  })
  const findVersions = vi.fn(async (args: { collection: string }) => ({
    docs: f.versions?.[args.collection] ?? [],
  }))
  return { find, findVersions } as never
}

const superAdmin = { id: 1, role: 'super-admin' } as never
const editor = { id: 2, role: 'editor' } as never
const hrefOf = (name: RegExp) => screen.getByRole('link', { name }).getAttribute('href')

const draftVersion = (parent: number, title: string, status = 'draft') => ({
  id: parent * 100,
  parent,
  updatedAt: ago(2 * 3600e3),
  version: { title, _status: status, updatedBy: 5, updatedAt: ago(2 * 3600e3) },
})

describe('Dashboard shortcuts and help', () => {
  it('links the four shortcuts, home page by id', async () => {
    render(await Dashboard({ payload: fakePayload(), user: superAdmin }))
    expect(hrefOf(/Ana sayfayı düzenle/)).toBe('/admin/collections/pages/7')
    expect(hrefOf(/Yeni etkinlik ekle/)).toBe('/admin/collections/events/create')
    expect(hrefOf(/Yeni haber ekle/)).toBe('/admin/collections/news/create')
    expect(hrefOf(/Medya yükle/)).toBe('/admin/collections/media/create')
  })

  it('falls back to a slug filter when the lookup throws', async () => {
    const payload = {
      find: vi.fn().mockRejectedValue(new Error('db')),
      findVersions: vi.fn().mockRejectedValue(new Error('db')),
    } as never
    render(await Dashboard({ payload, user: editor }))
    expect(hrefOf(/Ana sayfayı düzenle/)).toBe('/admin/collections/pages?where[slug][equals]=home')
  })

  it('explains how to undo a mistake', async () => {
    const { container } = render(await Dashboard({ payload: fakePayload(), user: editor }))
    expect(container.textContent).toContain('Bu sürüme geri döndür düğmesine basın')
    expect(container.textContent).toContain('Taslak olarak geri yükle seçeneğini kullanın')
    expect(screen.getByText(/Hata yaptım, nasıl geri alırım\?/)).toBeInTheDocument()
    expect(screen.getByText(/Sürümler/)).toBeInTheDocument()
  })
})

describe('Dashboard cards', () => {
  it('shows the four cards to a super admin', async () => {
    render(await Dashboard({ payload: fakePayload(), user: superAdmin }))
    for (const t of ['Yaklaşan etkinlikler', 'Yayın bekleyen taslaklar', 'Son değişiklikler', 'Yeni hata bildirimleri']) {
      expect(screen.getByRole('heading', { name: t })).toBeInTheDocument()
    }
  })

  it('hides bug reports from an editor and never queries them', async () => {
    const payload = fakePayload()
    render(await Dashboard({ payload, user: editor }))
    expect(screen.queryByText('Yeni hata bildirimleri')).toBeNull()
    expect(screen.getByText('Yaklaşan etkinlikler')).toBeInTheDocument()
    const calls = (payload as unknown as { find: { mock: { calls: { collection: string }[][] } } }).find.mock.calls
    expect(calls.some(([a]) => a.collection === 'error-reports')).toBe(false)
  })

  it('shows Turkish empty states', async () => {
    render(await Dashboard({ payload: fakePayload(), user: superAdmin }))
    for (const t of ['Yaklaşan etkinlik yok.', 'Yayın bekleyen taslak yok.', 'Henüz değişiklik yok.', 'Yeni hata bildirimi yok.']) {
      expect(screen.getByText(t)).toBeInTheDocument()
    }
  })

  it('one failing card says so and the rest still render', async () => {
    const payload = fakePayload({
      failEvents: true,
      versions: { news: [draftVersion(3, 'Taslak haber')] },
    })
    render(await Dashboard({ payload, user: superAdmin }))
    const card = screen.getByRole('heading', { name: 'Yaklaşan etkinlikler' }).closest('section')!
    expect(card.textContent).toContain('Şu an yüklenemedi.')
    const drafts = screen.getByRole('heading', { name: 'Yayın bekleyen taslaklar' }).closest('section')!
    expect(drafts.textContent).toContain('Taslak haber')
    expect(drafts.textContent).not.toContain('Şu an yüklenemedi.')
  })

  it('writes a change line with editor, type, title and relative time, linking to the edit view', async () => {
    const payload = fakePayload({
      versions: { events: [draftVersion(9, 'Fındık Şenliği', 'published')] },
      users: [{ id: 5, name: 'Ayşe Yılmaz', email: 'a@x.com' }],
    })
    render(await Dashboard({ payload, user: superAdmin }))
    const link = screen.getByRole('link', { name: 'Ayşe Yılmaz · Etkinlik: Fındık Şenliği · 2 saat önce' })
    expect(link.getAttribute('href')).toBe('/admin/collections/events/9')
  })

  it('falls back to email, then to a generic name', async () => {
    const payload = fakePayload({
      versions: { news: [draftVersion(1, 'Bir haber', 'published')], pages: [{ ...draftVersion(2, 'Bir sayfa', 'published'), version: { title: 'Bir sayfa', _status: 'published' } }] },
      users: [{ id: 5, email: 'a@x.com' }],
    })
    render(await Dashboard({ payload, user: superAdmin }))
    expect(screen.getByText(/a@x\.com · Haber: Bir haber/)).toBeInTheDocument()
    expect(screen.getByText(/Bilinmeyen kullanıcı · Sayfa: Bir sayfa/)).toBeInTheDocument()
  })

  it('lists upcoming events and links the bug-report card to the new-status filter', async () => {
    const payload = fakePayload({
      events: [{ id: 4, title: 'Festival', startDate: '2027-07-30T00:00:00.000Z', endDate: '2027-07-31T00:00:00.000Z' }],
      reports: [{ id: 1, path: '/etkinlikler/x', count: 3, lastSeen: ago(60e3) }],
    })
    render(await Dashboard({ payload, user: superAdmin }))
    expect(hrefOf(/Festival/)).toBe('/admin/collections/events/4')
    expect(screen.getByText(/\/etkinlikler\/x/)).toBeInTheDocument()
    expect(hrefOf(/Tüm hata bildirimleri/)).toBe('/admin/collections/error-reports?where[status][equals]=yeni')
  })
})
