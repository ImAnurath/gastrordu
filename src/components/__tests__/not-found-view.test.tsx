import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { NotFoundView } from '../NotFoundView'

describe('NotFoundView', () => {
  it('event copy and link to all events', () => {
    render(<NotFoundView section="event" />)
    expect(screen.getByRole('heading', { level: 1, name: 'Bu etkinlik bulunamadı ya da artık yayında değil' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Tüm etkinlikler' }).getAttribute('href')).toBe('/etkinlikler')
  })

  it('news copy and link to all news', () => {
    render(<NotFoundView section="news" />)
    expect(screen.getByRole('heading', { level: 1, name: 'Bu haber bulunamadı ya da artık yayında değil' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Tüm haberler' }).getAttribute('href')).toBe('/haberler')
  })

  it('page copy and link home', () => {
    render(<NotFoundView section="page" />)
    expect(screen.getByRole('heading', { level: 1, name: 'Bu sayfa bulunamadı ya da artık yayında değil' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Ana sayfaya dön' }).getAttribute('href')).toBe('/')
  })

  it('generic keeps the original copy', () => {
    render(<NotFoundView section="generic" />)
    expect(screen.getByRole('heading', { level: 1, name: 'Aradığınız sayfa bulunamadı' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Ana sayfaya dön' }).getAttribute('href')).toBe('/')
  })

  it('renders suggestions as links under the subheading', () => {
    render(
      <NotFoundView
        section="event"
        suggestions={[
          { href: '/etkinlikler/a', title: 'A etkinliği', meta: '1 Ağustos' },
          { href: '/etkinlikler/b', title: 'B etkinliği' },
        ]}
      />,
    )
    expect(screen.getByText('Bunlar ilginizi çekebilir')).toBeTruthy()
    expect(screen.getByRole('list')).toBeTruthy()
    expect(screen.getByRole('link', { name: /A etkinliği/ }).getAttribute('href')).toBe('/etkinlikler/a')
    expect(screen.getByText('1 Ağustos')).toBeTruthy()
    expect(screen.getByRole('link', { name: /B etkinliği/ })).toBeTruthy()
  })

  it('renders no list without suggestions', () => {
    render(<NotFoundView section="news" suggestions={[]} />)
    expect(screen.queryByRole('list')).toBeNull()
    expect(screen.queryByText('Bunlar ilginizi çekebilir')).toBeNull()
  })

  it.each(['event', 'news', 'page', 'generic'] as const)('%s: offers the site search', (section) => {
    render(<NotFoundView section={section} />)
    expect(screen.getByRole('link', { name: 'Sitede arayın' }).getAttribute('href')).toBe('/arama')
  })
})
