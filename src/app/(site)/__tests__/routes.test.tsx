import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import type { Event, News, Page } from '@/payload-types'
import { heroFull, image } from '@/blocks/__tests__/fixtures'

const cms = vi.hoisted(() => ({
  getPageBySlug: vi.fn(),
  getEventBySlug: vi.fn(),
  getNewsBySlug: vi.fn(),
  listEvents: vi.fn(),
  listNews: vi.fn(),
  listAllSlugs: vi.fn(),
  getGalleryImages: vi.fn(),
  getSiteSettings: vi.fn(),
  findRedirect: vi.fn(),
}))
vi.mock('@/lib/cms', () => cms)

const nav = vi.hoisted(() => ({
  notFound: vi.fn(() => {
    throw new Error('NEXT_NOT_FOUND')
  }),
  permanentRedirect: vi.fn((to: string) => {
    throw new Error(`NEXT_REDIRECT ${to}`)
  }),
}))
vi.mock('next/navigation', async (importOriginal) => ({
  ...(await importOriginal<typeof import('next/navigation')>()),
  notFound: nav.notFound,
  permanentRedirect: nav.permanentRedirect,
  useSearchParams: () => new URLSearchParams(),
}))

const headers = vi.hoisted(() => ({ draftMode: vi.fn(async () => ({ isEnabled: false })) }))
vi.mock('next/headers', () => headers)

import Home, * as homeRoute from '../page'
import SlugPage, * as slugRoute from '../[slug]/page'
import * as eventsRoute from '../etkinlikler/page'
import EventPage, * as eventRoute from '../etkinlikler/[slug]/page'
import NewsListPage, * as newsListRoute from '../haberler/page'
import NewsPage, * as newsRoute from '../haberler/[slug]/page'

const { dynamicParams, generateMetadata, generateStaticParams } = slugRoute

describe('route segment config', () => {
  it('every public route has the hourly time-based revalidation backstop', () => {
    for (const route of [homeRoute, slugRoute, eventsRoute, eventRoute, newsListRoute, newsRoute]) {
      expect((route as { revalidate?: number }).revalidate).toBe(3600)
    }
  })
})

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

const richTextBlock = (id: string, text: string) => ({
  id,
  blockType: 'richText',
  width: 'narrow',
  content: lexical(text),
})

const params = (slug: string) => ({ params: Promise.resolve({ slug }) })

beforeEach(() => {
  vi.clearAllMocks()
  cms.getGalleryImages.mockResolvedValue({})
  cms.getSiteSettings.mockResolvedValue({ siteName: 'Ordu Gastronomi Festivali' })
  headers.draftMode.mockResolvedValue({ isEnabled: false })
  cms.findRedirect.mockResolvedValue(null)
})

describe('home (/)', () => {
  it('renders the blocks of the page with slug "home"', async () => {
    cms.getPageBySlug.mockResolvedValue({ id: 1, title: 'Anasayfa', slug: 'home', layout: [heroFull] } as unknown as Page)
    render(await Home())
    expect(cms.getPageBySlug).toHaveBeenCalledWith('home', { draft: false })
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('ORDU GASTRONOMİ')
  })

  it('renders a friendly placeholder (not a crash) when no home page exists yet', async () => {
    cms.getPageBySlug.mockResolvedValue(null)
    render(await Home())
    expect(screen.getByText(/hazırlanıyor/i)).toBeInTheDocument()
  })

  it('asks for drafts only when Next draft mode is on', async () => {
    headers.draftMode.mockResolvedValue({ isEnabled: true })
    cms.getPageBySlug.mockResolvedValue(null)
    await Home()
    expect(cms.getPageBySlug).toHaveBeenCalledWith('home', { draft: true })
  })
})

describe('/[slug]', () => {
  it('calls notFound for an unknown slug', async () => {
    cms.getPageBySlug.mockResolvedValue(null)
    await expect(SlugPage(params('yok-boyle'))).rejects.toThrow('NEXT_NOT_FOUND')
    expect(nav.notFound).toHaveBeenCalled()
  })

  it('calls notFound for "home" (served at /) without querying', async () => {
    cms.getPageBySlug.mockResolvedValue({ id: 1, title: 'Anasayfa', slug: 'home' })
    await expect(SlugPage(params('home'))).rejects.toThrow('NEXT_NOT_FOUND')
    expect(nav.notFound).toHaveBeenCalled()
  })

  it('renders the page header and blocks', async () => {
    cms.getPageBySlug.mockResolvedValue({
      id: 2,
      title: 'Lezzetler',
      subtitle: 'Ordu mutfağı',
      slug: 'lezzetler',
      layout: [richTextBlock('r1', 'Fındık diyarı')],
    } as unknown as Page)
    render(await SlugPage(params('lezzetler')))
    expect(screen.getByRole('heading', { level: 1, name: 'Lezzetler' })).toBeInTheDocument()
    expect(screen.getByText('Fındık diyarı')).toBeInTheDocument()
  })

  it('statically generates every page slug except home, and allows new slugs', async () => {
    cms.listAllSlugs.mockResolvedValue(['home', 'lezzetler', 'iletisim'])
    expect(await generateStaticParams()).toEqual([{ slug: 'lezzetler' }, { slug: 'iletisim' }])
    expect(cms.listAllSlugs).toHaveBeenCalledWith('pages')
    expect(dynamicParams).toBe(true)
  })

  it('builds metadata from seo, falling back to the title', async () => {
    cms.getPageBySlug.mockResolvedValueOnce({ id: 2, title: 'Lezzetler', slug: 'lezzetler', seo: { title: 'Ordu Lezzetleri', description: 'GI ürünleri' } })
    expect(await generateMetadata(params('lezzetler'))).toMatchObject({ title: 'Ordu Lezzetleri', description: 'GI ürünleri' })
    cms.getPageBySlug.mockResolvedValueOnce({ id: 2, title: 'Lezzetler', slug: 'lezzetler', subtitle: 'Ordu mutfağı' })
    expect(await generateMetadata(params('lezzetler'))).toMatchObject({ title: 'Lezzetler', description: 'Ordu mutfağı' })
  })
})

describe('page descriptions', () => {
  const FOOTER = { footer: { about: 'Ordu Büyükşehir Belediyesi ve Valiliği ortak festivali.' } }
  const fallback = 'Ordu Büyükşehir Belediyesi ve Valiliği ortak festivali.'

  it('a CMS page uses the editor\'s description, then its subtitle, then the site text', async () => {
    cms.getSiteSettings.mockResolvedValue({ siteName: 'Festival', ...FOOTER })
    const page = { id: 2, title: 'Lezzetler', slug: 'lezzetler' }
    cms.getPageBySlug.mockResolvedValueOnce({ ...page, subtitle: 'Alt', seo: { description: 'Benim' } })
    expect(await generateMetadata(params('lezzetler'))).toMatchObject({ description: 'Benim' })
    cms.getPageBySlug.mockResolvedValueOnce({ ...page, subtitle: 'Alt' })
    expect(await generateMetadata(params('lezzetler'))).toMatchObject({ description: 'Alt' })
    cms.getPageBySlug.mockResolvedValueOnce({ ...page, subtitle: '', seo: { description: '' } })
    expect(await generateMetadata(params('lezzetler'))).toMatchObject({ description: fallback })
  })

  it('a CMS page with no site text at all still has a description', async () => {
    cms.getPageBySlug.mockResolvedValueOnce({ id: 2, title: 'Lezzetler', slug: 'lezzetler' })
    expect(await generateMetadata(params('lezzetler'))).toMatchObject({
      description: "Ordu'nun lezzetleri, etkinlikleri ve festival haberleri.",
    })
  })

  it('the home page has one without SEO fields, and an editor\'s wins', async () => {
    cms.getSiteSettings.mockResolvedValue({ siteName: 'Festival', ...FOOTER })
    cms.getPageBySlug.mockResolvedValueOnce({ id: 1, title: 'Anasayfa', slug: 'home' })
    expect(await homeRoute.generateMetadata()).toMatchObject({ description: fallback, openGraph: { description: fallback } })
    cms.getPageBySlug.mockResolvedValueOnce({ id: 1, title: 'Anasayfa', slug: 'home', seo: { description: 'Benim' } })
    expect(await homeRoute.generateMetadata()).toMatchObject({ description: 'Benim' })
  })
})

describe('detail page descriptions', () => {
  const FOOTER = { footer: { about: 'Ordu Büyükşehir Belediyesi ve Valiliği ortak festivali.' } }
  const site = 'Ordu Büyükşehir Belediyesi ve Valiliği ortak festivali.'
  const news = { id: 3, title: 'Haber', slug: 'haber', date: '2026-07-11T12:00:00.000Z' }
  const ev = { id: 5, title: 'Şenlik', slug: 'senlik', startDate: '2026-07-30T09:00:00.000Z', endDate: '2026-07-31T09:00:00.000Z' }

  it('news and event pages fall back to the site text, in the meta and the share card', async () => {
    cms.getSiteSettings.mockResolvedValue({ siteName: 'Festival', ...FOOTER })
    cms.getNewsBySlug.mockResolvedValueOnce(news)
    expect(await newsRoute.generateMetadata(params('haber'))).toMatchObject({ description: site, openGraph: { description: site } })
    cms.getEventBySlug.mockResolvedValueOnce(ev)
    expect(await eventRoute.generateMetadata(params('senlik'))).toMatchObject({ description: site, openGraph: { description: site } })
  })

  it('a summary wins over the site text, and an SEO text over both', async () => {
    cms.getSiteSettings.mockResolvedValue({ siteName: 'Festival', ...FOOTER })
    cms.getNewsBySlug.mockResolvedValueOnce({ ...news, summary: 'Özet' })
    expect(await newsRoute.generateMetadata(params('haber'))).toMatchObject({ description: 'Özet' })
    cms.getNewsBySlug.mockResolvedValueOnce({ ...news, summary: 'Özet', seo: { description: 'Benim' } })
    expect(await newsRoute.generateMetadata(params('haber'))).toMatchObject({ description: 'Benim', openGraph: { description: 'Benim' } })
    cms.getEventBySlug.mockResolvedValueOnce({ ...ev, summary: 'Özet' })
    expect(await eventRoute.generateMetadata(params('senlik'))).toMatchObject({ description: 'Özet' })
    cms.getEventBySlug.mockResolvedValueOnce({ ...ev, summary: 'Özet', seo: { description: 'Benim' } })
    expect(await eventRoute.generateMetadata(params('senlik'))).toMatchObject({ description: 'Benim' })
  })
})

describe('/etkinlikler/[slug]', () => {
  const event = {
    id: 5,
    title: 'YEDAŞ Gastro Ordu Festivali',
    slug: '2026-gastro-ordu-festivali',
    startDate: '2026-07-30T09:00:00.000Z',
    endDate: '2026-07-31T09:00:00.000Z',
    venue: 'Tayfun Gürsoy Parkı',
    coverImage: image(4, 'Afiş'),
    program: [
      { id: 'p1', date: '2026-07-30T09:00:00.000Z', time: '10:00', title: 'Açılış Töreni' },
      { id: 'p2', date: '2026-07-31T09:00:00.000Z', time: '11:00', title: 'Yarışma' },
    ],
    layout: [richTextBlock('r1', 'Festival amacı'), richTextBlock('r2', 'İkinci bölüm')],
  } as unknown as Event

  it('renders title, dates, venue and a #program section after the first block', async () => {
    cms.getEventBySlug.mockResolvedValue(event)
    const { container } = render(await EventPage(params(event.slug)))
    expect(screen.getByRole('heading', { level: 1, name: event.title })).toBeInTheDocument()
    expect(screen.getByText(/30–31 Temmuz 2026/)).toBeInTheDocument()
    expect(screen.getByText(/Tayfun Gürsoy Parkı/)).toBeInTheDocument()

    const program = container.querySelector('section#program') as HTMLElement
    expect(program).not.toBeNull()
    expect(within(program).getByText('Açılış Töreni')).toBeInTheDocument()

    const text = container.textContent ?? ''
    expect(text.indexOf('Festival amacı')).toBeLessThan(text.indexOf('Açılış Töreni'))
    expect(text.indexOf('Açılış Töreni')).toBeLessThan(text.indexOf('İkinci bölüm'))
  })

  it('omits the program section when the event has no program', async () => {
    cms.getEventBySlug.mockResolvedValue({ ...event, program: [] })
    const { container } = render(await EventPage(params(event.slug)))
    expect(container.querySelector('#program')).toBeNull()
  })

  it('calls notFound for an unknown event', async () => {
    cms.getEventBySlug.mockResolvedValue(null)
    await expect(EventPage(params('yok'))).rejects.toThrow('NEXT_NOT_FOUND')
  })
})

describe('/haberler', () => {
  it('lists news, tolerating a card without cover image', async () => {
    cms.listNews.mockResolvedValue([
      { id: 1, title: 'Kapaklı haber', slug: 'kapakli', date: '2026-07-20T09:00:00.000Z', coverImage: image(1, 'Kapak') },
      { id: 2, title: 'Kapaksız haber', slug: 'kapaksiz', date: '2026-07-10T09:00:00.000Z', coverImage: null },
    ] as unknown as News[])
    render(await NewsListPage())
    expect(screen.getByRole('link', { name: 'Kapaksız haber' })).toHaveAttribute('href', '/haberler/kapaksiz')
    expect(screen.getByRole('link', { name: 'Kapaklı haber' })).toHaveAttribute('href', '/haberler/kapakli')
  })
})

describe('/haberler/[slug]', () => {
  it('renders body text and the attachment link', async () => {
    cms.getNewsBySlug.mockResolvedValue({
      id: 3,
      title: 'Stant başvuruları başladı',
      slug: 'stant',
      date: '2026-07-13T09:00:00.000Z',
      body: lexical('Başvurular 17 Temmuz 2026 Cuma gününe kadar sürecek.'),
      attachment: { id: 9, title: 'Stant Başvuru Formu', url: '/api/documents/file/stant.pdf', filename: 'stant.pdf' },
    } as unknown as News)
    render(await NewsPage(params('stant')))
    expect(screen.getByRole('heading', { level: 1, name: /Stant başvuruları başladı/ })).toBeInTheDocument()
    expect(screen.getByText(/17 Temmuz 2026 Cuma/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Stant Başvuru Formu/ })).toHaveAttribute('href', '/api/documents/file/stant.pdf')
  })

  it('calls notFound for an unknown slug', async () => {
    cms.getNewsBySlug.mockResolvedValue(null)
    await expect(NewsPage(params('yok'))).rejects.toThrow('NEXT_NOT_FOUND')
  })
})

describe('old slug URLs (redirects collection)', () => {
  const routes = [
    { name: '/[slug]', page: SlugPage, find: cms.getPageBySlug, path: '/eski' },
    { name: '/etkinlikler/[slug]', page: EventPage, find: cms.getEventBySlug, path: '/etkinlikler/eski' },
    { name: '/haberler/[slug]', page: NewsPage, find: cms.getNewsBySlug, path: '/haberler/eski' },
  ]

  it.each(routes)('$name: a miss with a redirect issues a permanent redirect', async ({ page, find, path }) => {
    find.mockResolvedValue(null)
    cms.findRedirect.mockResolvedValue('/yeni-adres')
    await expect(page(params('eski'))).rejects.toThrow('NEXT_REDIRECT /yeni-adres')
    expect(cms.findRedirect).toHaveBeenCalledWith(path)
    expect(nav.permanentRedirect).toHaveBeenCalledWith('/yeni-adres')
    expect(nav.notFound).not.toHaveBeenCalled()
  })

  it.each(routes)('$name: editor previews never follow redirects', async ({ page, find }) => {
    headers.draftMode.mockResolvedValue({ isEnabled: true })
    find.mockResolvedValue(null)
    cms.findRedirect.mockResolvedValue('/yeni-adres')
    await expect(page(params('eski'))).rejects.toThrow('NEXT_NOT_FOUND')
    expect(cms.findRedirect).not.toHaveBeenCalled()
  })
})

describe('page transitions', () => {
  const seen: Record<string, unknown>[] = []
  const event = {
    id: 5,
    title: 'Şenlik',
    slug: 'senlik',
    startDate: '2026-07-30T09:00:00.000Z',
    endDate: '2026-07-31T09:00:00.000Z',
    coverImage: image(4),
    layout: [],
  } as unknown as Event
  const item = { id: 3, title: 'Haber', slug: 'haber', date: '2026-07-13T09:00:00.000Z', coverImage: image(2) } as unknown as News

  beforeEach(() => {
    seen.length = 0
    vi.resetModules()
    vi.doMock('react', async (importOriginal) => ({
      ...(await importOriginal<typeof import('react')>()),
      ViewTransition: ({ children, ...props }: { children: React.ReactNode }) => {
        seen.push(props)
        return children
      },
    }))
  })
  afterEach(() => vi.doUnmock('react'))

  it('every page fades as one piece', async () => {
    cms.getPageBySlug.mockResolvedValue(null)
    cms.listEvents.mockResolvedValue([])
    cms.listNews.mockResolvedValue([])
    cms.getEventBySlug.mockResolvedValue(event)
    cms.getNewsBySlug.mockResolvedValue(item)
    cms.getGalleryImages.mockResolvedValue([])
    const pages = [
      (await import('../page')).default(),
      (await import('../etkinlikler/page')).default(),
      (await import('../haberler/page')).default(),
      (await import('../etkinlikler/[slug]/page')).default(params('senlik')),
      (await import('../haberler/[slug]/page')).default(params('haber')),
      (await import('../arama/page')).default(),
    ]
    for (const page of pages) {
      seen.length = 0
      const { unmount } = render(await page)
      expect(seen[0]).toEqual({ enter: 'page-enter', exit: 'page-exit', default: 'none' })
      unmount()
    }
  })

  it('a list cover and its detail page share a name', async () => {
    cms.listEvents.mockResolvedValueOnce([event]).mockResolvedValueOnce([])
    cms.listNews.mockResolvedValue([item])
    for (const [page, name] of [
      [(await import('../etkinlikler/page')).default, 'event-cover-5'],
      [(await import('../haberler/page')).default, 'news-cover-3'],
    ] as const) {
      seen.length = 0
      render(await page())
      expect(seen.filter((p) => p.name)).toEqual([{ name, share: 'cover-morph', default: 'none' }])
    }
    cms.getEventBySlug.mockResolvedValue(event)
    cms.getNewsBySlug.mockResolvedValue(item)
    for (const [page, name] of [
      [(await import('../etkinlikler/[slug]/page')).default(params('senlik')), 'event-cover-5'],
      [(await import('../haberler/[slug]/page')).default(params('haber')), 'news-cover-3'],
    ] as const) {
      seen.length = 0
      render(await page)
      expect(seen.filter((p) => p.name)).toEqual([{ name, share: 'cover-morph', default: 'none' }])
    }
  })
})
