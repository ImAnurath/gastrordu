import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { Announcements } from '../Announcements'

const announcements = [
  {
    title: 'Ordu Yemekleri Yarışması başvuruları açık',
    endedTitle: 'Ordu Yemekleri Yarışması başvuruları sona erdi',
    deadline: '2026-07-24T23:59:59+03:00',
    deadlineLabel: 'Son gün 24 Temmuz',
    href: '/yarisma',
    linkLabel: 'Yarışma Detayları',
  },
  {
    title: 'Stant başvuruları devam ediyor',
    endedTitle: 'Stant başvuruları sona erdi',
    deadline: '2026-07-17T18:00:00+03:00',
    deadlineLabel: 'Son gün 17 Temmuz',
    href: '/haberler/stant-basvurulari-basladi',
    linkLabel: 'Duyuruyu Oku',
  },
]

const items = announcements.map((a) => ({ ...a, id: a.href, autoLabel: '' }))

// The band reads the live clock, so pin Date (and only Date — intervals stay
// real) to make expiry behavior deterministic.
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
})
afterEach(() => {
  vi.useRealTimers()
})

describe('Announcements', () => {
  it('shows both deadlines as open before 17 Temmuz', () => {
    vi.setSystemTime(new Date('2026-07-15T12:00:00+03:00'))
    render(<Announcements items={items} />)
    expect(screen.getByText('Son gün 24 Temmuz')).toBeInTheDocument()
    expect(screen.getByText('Son gün 17 Temmuz')).toBeInTheDocument()
    expect(screen.queryByText('Başvurular sona erdi')).not.toBeInTheDocument()
  })

  it('marks only the stant announcement as ended between the deadlines', () => {
    vi.setSystemTime(new Date('2026-07-20T12:00:00+03:00'))
    render(<Announcements items={items} />)
    expect(screen.getByText('Stant başvuruları sona erdi')).toBeInTheDocument()
    expect(screen.getByText('Son gün 24 Temmuz')).toBeInTheDocument()
    expect(screen.getAllByText('Başvurular sona erdi')).toHaveLength(1)
  })

  it('marks both as ended after 24 Temmuz, links stay', () => {
    vi.setSystemTime(new Date('2026-08-01T12:00:00+03:00'))
    render(<Announcements items={items} />)
    expect(screen.getByText('Ordu Yemekleri Yarışması başvuruları sona erdi')).toBeInTheDocument()
    expect(screen.getByText('Stant başvuruları sona erdi')).toBeInTheDocument()
    expect(screen.getAllByText('Başvurular sona erdi')).toHaveLength(2)
    expect(screen.getByRole('link', { name: /Yarışma Detayları/ })).toHaveAttribute('href', '/yarisma')
  })

  describe('without a typed label', () => {
    const auto = [
      {
        id: 'a',
        title: 'Başvurular açık',
        endedTitle: 'Başvurular kapandı',
        deadline: '2026-07-24T18:00:00+03:00',
        deadlineLabel: '',
        autoLabel: 'Son gün 24 Temmuz',
        href: null,
        linkLabel: null,
      },
    ]

    it('counts down to the last day and then ends', () => {
      vi.setSystemTime(new Date('2026-07-23T12:00:00+03:00'))
      const { unmount } = render(<Announcements items={auto} />)
      expect(screen.getByText('Yarın son gün')).toBeInTheDocument()
      unmount()
      vi.setSystemTime(new Date('2026-07-24T12:00:00+03:00'))
      const r = render(<Announcements items={auto} />)
      expect(screen.getByText('Bugün son gün, saat 18:00')).toBeInTheDocument()
      r.unmount()
      vi.setSystemTime(new Date('2026-07-25T12:00:00+03:00'))
      render(<Announcements items={auto} />)
      expect(screen.getByText('Başvurular sona erdi')).toBeInTheDocument()
    })

    it('lets a typed label win on the last day', () => {
      vi.setSystemTime(new Date('2026-07-24T12:00:00+03:00'))
      render(<Announcements items={[{ ...auto[0], deadlineLabel: 'Son başvuru', autoLabel: '' }]} />)
      expect(screen.getByText('Son başvuru')).toBeInTheDocument()
    })

    it('server render shows autoLabel', () => {
      expect(renderToString(<Announcements items={auto} />)).toContain('Son gün 24 Temmuz')
    })
  })
})
