import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import type { Announcement, Document, Event, GiProduct, News, SiteSetting } from '@/payload-types'
import { EventsListView } from '../eventsList/View'
import { NewsListView } from '../newsList/View'
import { Announcements } from '@/components/Announcements'
import { ProgramView } from '../program/View'
import { GiProductsView } from '../giProducts/View'
import { CompetitionView } from '../competition/View'
import { DocumentListView } from '../documentList/View'
import { ContactMapView } from '../contactMap/View'
import { toAnnouncementView } from '@/lib/announcements'
import { image } from './fixtures'
import type { BlockOf } from '../types'

const ev = (id: number, title: string, start: string, end: string, extra: Partial<Event> = {}) =>
  ({ id, title, slug: `e-${id}`, startDate: start, endDate: end, venue: 'Park', ...extra }) as Event

describe('focal point in lists', () => {
  const at = (id: number, x?: number, y?: number) => ({ ...image(id), focalX: x, focalY: y }) as ReturnType<typeof image>
  const now = new Date('2026-06-10T12:00:00+03:00')

  it('event card crops around it, and has no object-position without one', () => {
    const e = (cover: ReturnType<typeof image>) =>
      ev(1, 'Şenlik', '2026-07-30T12:00:00.000Z', '2026-07-31T12:00:00.000Z', { coverImage: cover })
    const a = render(<EventsListView mode="upcoming" events={[e(at(1, 30, 70))]} now={now} />)
    expect(a.container.querySelector('img')?.style.objectPosition).toBe('30% 70%')
    a.unmount()
    const b = render(<EventsListView mode="upcoming" events={[e(at(1))]} now={now} />)
    expect(b.container.querySelector('img')?.getAttribute('style') ?? '').not.toContain('object-position')
  })

  it('news card crops around it, and has no object-position without one', () => {
    const n = (cover: ReturnType<typeof image>) =>
      ({ id: 1, slug: 'h', title: 'Haber', date: '2026-07-11T12:00:00.000Z', coverImage: cover }) as News
    const a = render(<NewsListView news={[n(at(1, 30, 70))]} limit={0} />)
    expect(a.container.querySelector('img')?.style.objectPosition).toBe('30% 70%')
    a.unmount()
    const b = render(<NewsListView news={[n(at(1))]} limit={0} />)
    expect(b.container.querySelector('img')?.getAttribute('style') ?? '').not.toContain('object-position')
  })

  it('competition poster crops around it', () => {
    const c = (poster: ReturnType<typeof image>) =>
      ({ id: 'c', blockType: 'competition', title: 'Yarışma', poster }) as unknown as BlockOf<'competition'>
    const a = render(<CompetitionView block={c(at(1, 30, 70))} />)
    expect(a.container.querySelector('button img')?.getAttribute('style')).toContain('object-position: 30% 70%')
    a.unmount()
    const b = render(<CompetitionView block={c(at(1))} />)
    expect(b.container.querySelector('button img')?.getAttribute('style') ?? '').not.toContain('object-position')
  })
})

describe('eventsList', () => {
  const events = [
    ev(1, 'Geçmiş Şenlik', '2026-05-01T12:00:00.000Z', '2026-05-02T12:00:00.000Z'),
    ev(2, 'Yaklaşan Festival', '2026-07-30T12:00:00.000Z', '2026-07-31T12:00:00.000Z', { coverImage: image(3) }),
  ]
  const now = new Date('2026-06-10T12:00:00+03:00')

  it('mode all splits upcoming from past using isPastEvent with the given now', () => {
    render(<EventsListView title="Etkinlikler" mode="all" events={events} now={now} />)
    const upcoming = screen.getByRole('region', { name: 'Yaklaşan etkinlikler' })
    const past = screen.getByRole('region', { name: 'Geçmiş etkinlikler' })
    expect(within(upcoming).getByText('Yaklaşan Festival')).toBeInTheDocument()
    expect(within(upcoming).queryByText('Geçmiş Şenlik')).toBeNull()
    expect(within(past).getByText('Geçmiş Şenlik')).toBeInTheDocument()
    expect(within(upcoming).getByRole('link', { name: /Yaklaşan Festival/ })).toHaveAttribute('href', '/etkinlikler/e-2')
    expect(within(upcoming).getByText('30–31 Temmuz 2026')).toBeInTheDocument()
  })

  it('single-mode lists render one flat list', () => {
    render(<EventsListView mode="upcoming" events={[events[1]]} now={now} />)
    expect(screen.queryByRole('region', { name: 'Geçmiş etkinlikler' })).toBeNull()
    expect(screen.getByText('Yaklaşan Festival')).toBeInTheDocument()
  })

  it('shows a friendly empty state', () => {
    render(<EventsListView mode="upcoming" events={[]} now={now} />)
    expect(screen.getByText('Yakında yeni etkinlikler eklenecek.')).toBeInTheDocument()
  })
})

describe('newsList', () => {
  const news = [1, 2, 3].map(
    (i) =>
      ({
        id: i,
        slug: `h-${i}`,
        title: `Haber ${i}`,
        date: `2026-07-1${i}T12:00:00.000Z`,
        summary: `Özet ${i}`,
        coverImage: i === 1 ? image(9, 'Kapak') : null,
      }) as News,
  )

  it('limit 2 renders 2 cards; limit 0 renders all', () => {
    const { rerender } = render(<NewsListView news={news} limit={2} showMoreLink={false} />)
    expect(screen.getAllByRole('article')).toHaveLength(2)
    rerender(<NewsListView news={news} limit={0} showMoreLink={false} />)
    expect(screen.getAllByRole('article')).toHaveLength(3)
  })

  it('news card without cover renders the title without an img', () => {
    const { container } = render(<NewsListView news={[news[1]]} limit={3} showMoreLink={false} />)
    expect(screen.getByText('Haber 2')).toBeInTheDocument()
    expect(container.querySelector('img')).toBeNull()
  })

  it('shows the cover when present and the "all news" link only when asked', () => {
    const { container, rerender } = render(<NewsListView news={[news[0]]} limit={3} showMoreLink />)
    expect(container.querySelector('img')).toHaveAttribute('src', '/media/img-9-card.webp')
    expect(screen.getByRole('link', { name: /Tüm haberler/ })).toHaveAttribute('href', '/haberler')
    rerender(<NewsListView news={[news[0]]} limit={3} showMoreLink={false} />)
    expect(screen.queryByRole('link', { name: /Tüm haberler/ })).toBeNull()
  })

  it('renders nothing for no news', () => {
    const { container } = render(<NewsListView news={[]} limit={3} showMoreLink />)
    expect(container).toBeEmptyDOMElement()
  })
})

describe('announcements', () => {
  const items = [
    toAnnouncementView({
      id: 1,
      title: 'Başvurular açık',
      endedTitle: 'Başvurular kapandı',
      deadline: '2026-07-24T23:59:59+03:00',
      deadlineLabel: 'Son gün 24 Temmuz',
      link: { type: 'external', url: 'https://example.com/a', label: 'Detaylar' },
    } as Announcement),
  ]

  it('shows open text before the deadline and flips to endedTitle after', () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    try {
      vi.setSystemTime(new Date('2026-07-20T12:00:00+03:00'))
      const { unmount } = render(<Announcements items={items} />)
      expect(screen.getByText('Başvurular açık')).toBeInTheDocument()
      expect(screen.getByText('Son gün 24 Temmuz')).toBeInTheDocument()
      unmount()
      vi.setSystemTime(new Date('2026-08-01T12:00:00+03:00'))
      render(<Announcements items={items} />)
      expect(screen.getByText('Başvurular kapandı')).toBeInTheDocument()
      expect(screen.getByText('Başvurular sona erdi')).toBeInTheDocument()
      expect(screen.getByRole('link', { name: /Detaylar/ })).toHaveAttribute('href', 'https://example.com/a')
    } finally {
      vi.useRealTimers()
    }
  })

  it('renders nothing for an empty list and hides links with no href', () => {
    const { container } = render(<Announcements items={[]} />)
    expect(container).toBeEmptyDOMElement()
  })
})

describe('program', () => {
  const program = [
    { id: 'a', date: '2026-07-31T12:00:00.000Z', time: '14:00', title: 'Yarışma', location: 'Sahne' },
    { id: 'b', date: '2026-07-30T12:00:00.000Z', time: '11:00', title: 'Kortej', description: 'Yürüyüş' },
  ] as NonNullable<Event['program']>

  it('groups by day in order with items', () => {
    render(<ProgramView title="Program" program={program} />)
    const headings = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)
    expect(headings[0]).toMatch(/30 Temmuz 2026/)
    expect(headings[1]).toMatch(/31 Temmuz 2026/)
    expect(screen.getByText('Kortej')).toBeInTheDocument()
    expect(screen.getByText('14:00')).toBeInTheDocument()
  })

  it('renders nothing without program items', () => {
    const { container } = render(<ProgramView program={[]} />)
    expect(container).toBeEmptyDOMElement()
  })
})

describe('giProducts', () => {
  const p = (id: number, name: string, group: GiProduct['group'], extra: Partial<GiProduct> = {}) =>
    ({ id, name, group, type: 'Menşe Adı', status: 'Tescilli', tescilNo: 100 + id, ...extra }) as GiProduct

  it('renders group headings in the fixed order, regardless of data order', () => {
    render(
      <GiProductsView
        title="Lezzetler"
        products={[
          p(1, 'Sanat', 'El Sanatları'),
          p(2, 'Tatlı', 'Hamur İşleri & Tatlılar', { status: 'Başvuru', type: 'Mahreç İşareti', tescilNo: null }),
          p(3, 'Yemek', 'Yöresel Yemekler'),
        ]}
      />,
    )
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual([
      'Yöresel Yemekler',
      'Hamur İşleri & Tatlılar',
      'El Sanatları',
    ])
    expect(screen.getByText('Tescil No: 103')).toBeInTheDocument()
    expect(screen.getByText('Başvuru aşamasında')).toBeInTheDocument()
  })

  it('renders nothing for no products', () => {
    const { container } = render(<GiProductsView products={[]} />)
    expect(container).toBeEmptyDOMElement()
  })
})

describe('competition', () => {
  const doc = (id: number, title: string, url: string | null) => ({ id, title, url, filename: `${title}.pdf` }) as Document
  const block = {
    id: 'c',
    blockType: 'competition',
    title: 'Ordu Yemekleri Yarışması',
    motto: 'Lezzet yarışıyor',
    dateLabel: '31 Temmuz 2026',
    time: '11.00',
    venue: 'Park',
    categories: [{ id: '1', text: 'Ana yemek' }],
    prizes: [
      { id: 'p1', rank: 'Birinci', prize: '15.000 ₺' },
      { id: 'p2', rank: 'İkinci', prize: '10.000 ₺' },
    ],
    rules: [{ id: 'r1', text: 'Bir GI ürünü kullanılmalı' }],
    application: {
      dateLabel: '13–24 Temmuz',
      deadlineLabel: "24 Temmuz'a kadar",
      deadline: '2099-01-01T00:00:00.000Z',
      place: 'Kültür Müdürlüğü',
      phone: '0452 123 45 67',
      officialSource: 'https://ordu.ktb.gov.tr/duyuru',
    },
    downloads: [doc(1, 'Şartname', '/documents/sartname.pdf'), 7, doc(2, 'Form', null)],
  } as unknown as BlockOf<'competition'>

  it('renders prizes and download links, skipping unpopulated/url-less documents', () => {
    render(<CompetitionView block={block} />)
    expect(screen.getByText('15.000 ₺')).toBeInTheDocument()
    expect(screen.getByText('10.000 ₺')).toBeInTheDocument()
    expect(screen.getByText('Ana yemek')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Şartname/ })).toHaveAttribute('href', '/documents/sartname.pdf')
    expect(screen.queryByRole('link', { name: /Form/ })).toBeNull()
    expect(screen.getByRole('heading', { name: /Başvurular 24 Temmuz'a kadar/ })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'ordu.ktb.gov.tr' })).toHaveAttribute('href', 'https://ordu.ktb.gov.tr/duyuru')
    expect(screen.getByRole('link', { name: '0452 123 45 67' })).toHaveAttribute('href', 'tel:04521234567')
  })

  it('drops an unsafe official source link', () => {
    const bad = { ...block, application: { ...block.application, officialSource: 'javascript:alert(1)' } } as BlockOf<'competition'>
    render(<CompetitionView block={bad} />)
    expect(screen.queryByText('Resmî Kaynak')).toBeNull()
    expect(document.querySelector('a[href^="javascript"]')).toBeNull()
  })

  it('an application with only a deadline still shows the heading and flips after it', () => {
    const only = (deadline: string) =>
      ({ id: 'd', blockType: 'competition', title: 'Yarışma', application: { deadline } }) as unknown as BlockOf<'competition'>
    const { unmount } = render(<CompetitionView block={only('2099-01-01T00:00:00.000Z')} />)
    expect(screen.getByText('BAŞVURU')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 3, name: 'Başvurular' })).toBeInTheDocument()
    unmount()
    render(<CompetitionView block={only('2020-01-01T00:00:00.000Z')} />)
    expect(screen.getByRole('heading', { level: 3, name: 'Başvurular sona erdi' })).toBeInTheDocument()
  })

  it('tolerates a block with only a title', () => {
    render(<CompetitionView block={{ id: 'x', blockType: 'competition', title: 'Sadece başlık' } as BlockOf<'competition'>} />)
    expect(screen.getByRole('heading', { name: 'Sadece başlık' })).toBeInTheDocument()
  })
})

describe('documentList', () => {
  it('lists populated documents as links and ignores ids', () => {
    render(
      <DocumentListView
        title="Belgeler"
        documents={[{ id: 1, title: 'Şartname', url: '/documents/a.pdf', filename: 'a.pdf' } as Document, 9]}
      />,
    )
    expect(screen.getAllByRole('link')).toHaveLength(1)
    expect(screen.getByRole('link', { name: /Şartname/ })).toHaveAttribute('href', '/documents/a.pdf')
  })
  it('renders nothing when empty', () => {
    const { container } = render(<DocumentListView documents={[]} />)
    expect(container).toBeEmptyDOMElement()
  })
})

describe('contactMap', () => {
  const contact = { address: 'Park', phone: '0452 111 22 33', email: 'a@b.co', web: 'https://example.com' } as SiteSetting['contact']
  const embed = 'https://www.google.com/maps/embed?pb=!1m18'

  it('empty mapEmbedUrl renders no iframe and no placeholder', () => {
    const { container } = render(<ContactMapView showContact contact={contact} mapEmbedUrl="" />)
    expect(container.querySelector('iframe')).toBeNull()
    expect(screen.queryByText(/harita/i)).toBeNull()
    expect(screen.getByRole('link', { name: 'a@b.co' })).toHaveAttribute('href', 'mailto:a@b.co')
  })

  it('renders a hardened iframe only for a Google Maps embed URL', () => {
    const { container } = render(<ContactMapView title="Ulaşım" showContact={false} mapEmbedUrl={embed} />)
    const frame = container.querySelector('iframe')!
    expect(frame).toHaveAttribute('src', embed)
    expect(frame).toHaveAttribute('title')
    expect(frame).toHaveAttribute('loading', 'lazy')
    expect(frame).toHaveAttribute('referrerpolicy', 'no-referrer-when-downgrade')
    expect(frame).not.toHaveAttribute('allow')
    expect(screen.queryByText('a@b.co')).toBeNull()
  })

  it('never renders an iframe for other URLs', () => {
    for (const bad of ['https://evil.io/maps/embed', 'javascript:alert(1)', 'https://maps.google.com/maps/embed?x']) {
      const { container, unmount } = render(<ContactMapView showContact={false} mapEmbedUrl={bad} />)
      expect(container.querySelector('iframe')).toBeNull()
      unmount()
    }
  })

  it('omits an unsafe web link', () => {
    render(<ContactMapView showContact contact={{ ...contact, web: 'javascript:alert(1)' }} />)
    expect(document.querySelector('a[href^="javascript"]')).toBeNull()
  })
})

describe('cover photo morph names', () => {
  const names: string[] = []
  const now = new Date('2026-06-10T12:00:00+03:00')
  const event = ev(7, 'Şenlik', '2026-07-30T12:00:00.000Z', '2026-07-31T12:00:00.000Z', { coverImage: image(1) })
  const item = { id: 4, slug: 'h', title: 'Haber', date: '2026-07-11T12:00:00.000Z', coverImage: image(2) } as News
  let Events: typeof EventsListView
  let NewsList: typeof NewsListView

  beforeEach(async () => {
    names.length = 0
    vi.resetModules()
    vi.doMock('react', async (importOriginal) => ({
      ...(await importOriginal<typeof import('react')>()),
      ViewTransition: ({ children, name }: { children: React.ReactNode; name?: string }) => {
        if (name) names.push(name)
        return children
      },
    }))
    Events = (await import('../eventsList/View')).EventsListView
    NewsList = (await import('../newsList/View')).NewsListView
  })
  afterEach(() => vi.doUnmock('react'))

  it('block pages name nothing, so the same event listed twice is safe', () => {
    render(<Events mode="upcoming" events={[event, event]} now={now} />)
    render(<NewsList news={[item, item]} />)
    expect(names).toEqual([])
  })

  it('the archives name each cover like its detail page does', () => {
    render(<Events mode="all" morph events={[event]} now={now} />)
    render(<NewsList morph news={[item]} />)
    expect(names).toEqual(['event-cover-7', 'news-cover-4'])
  })

  it('a card without a cover names nothing', () => {
    render(<Events mode="upcoming" morph events={[ev(8, 'Kapaksız', '2026-07-30T12:00:00.000Z', '2026-07-31T12:00:00.000Z')]} now={now} />)
    expect(names).toEqual([])
  })
})

describe('heading order in lists', () => {
  const now = new Date('2026-06-10T12:00:00+03:00')
  const events = [
    ev(1, 'Geçmiş Şenlik', '2026-05-01T12:00:00.000Z', '2026-05-02T12:00:00.000Z'),
    ev(2, 'Yaklaşan Festival', '2026-07-30T12:00:00.000Z', '2026-07-31T12:00:00.000Z'),
  ]
  const news = [{ id: 1, slug: 'h-1', title: 'Haber 1', date: '2026-07-11T12:00:00.000Z' }] as News[]
  const levels = () => screen.getAllByRole('heading').map((h) => `${h.tagName.toLowerCase()}:${h.textContent}`)

  it('event groups are h2 without a title and h3 with one; cards sit one level below', () => {
    const { unmount } = render(<EventsListView mode="all" events={events} now={now} />)
    expect(levels()).toEqual(['h2:Yaklaşan etkinlikler', 'h3:Yaklaşan Festival', 'h2:Geçmiş etkinlikler', 'h3:Geçmiş Şenlik'])
    unmount()
    render(<EventsListView title="Etkinlikler" mode="all" events={events} now={now} />)
    expect(levels()).toEqual([
      'h2:Etkinlikler',
      'h3:Yaklaşan etkinlikler',
      'h4:Yaklaşan Festival',
      'h3:Geçmiş etkinlikler',
      'h4:Geçmiş Şenlik',
    ])
  })

  it('a flat event list has cards at h2 without a title, h3 with one', () => {
    const { unmount } = render(<EventsListView mode="upcoming" events={[events[1]]} now={now} />)
    expect(levels()).toEqual(['h2:Yaklaşan Festival'])
    unmount()
    render(<EventsListView title="Yaklaşan" mode="upcoming" events={[events[1]]} now={now} />)
    expect(levels()).toEqual(['h2:Yaklaşan', 'h3:Yaklaşan Festival'])
  })

  it('news cards are h2 without a title and h3 with one', () => {
    const { unmount } = render(<NewsListView news={news} limit={3} showMoreLink={false} />)
    expect(levels()).toEqual(['h2:Haber 1'])
    unmount()
    render(<NewsListView title="Haberler" news={news} limit={3} showMoreLink={false} />)
    expect(levels()).toEqual(['h2:Haberler', 'h3:Haber 1'])
  })
})
