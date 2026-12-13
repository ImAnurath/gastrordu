import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createEvent, fireEvent, render, screen, within } from '@testing-library/react'

const nav = vi.hoisted(() => ({ usePathname: vi.fn(() => '/') }))
vi.mock('next/navigation', () => nav)

import { Header } from '../Header'

const menu = [
  { label: 'Anasayfa', href: '/' },
  { label: 'Etkinlikler', href: '/etkinlikler' },
  { label: 'Lezzetler', href: '/lezzetler' },
  { label: 'Haberler', href: '/haberler' },
]
const base = { siteName: 'Ordu Gastronomi Festivali', logoUrl: '/media/logo.png', menu }

describe('Header', () => {
  beforeEach(() => {
    nav.usePathname.mockReturnValue('/')
  })

  it('renders the menu from site settings', () => {
    render(<Header {...base} />)
    for (const { label, href } of menu) {
      expect(screen.getAllByRole('link', { name: label })[0]).toHaveAttribute('href', href)
    }
  })

  it('marks the active item from the pathname, including nested routes', () => {
    nav.usePathname.mockReturnValue('/etkinlikler/2026-gastro-ordu-festivali')
    render(<Header {...base} />)
    expect(screen.getByRole('link', { name: 'Etkinlikler' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Anasayfa' })).not.toHaveAttribute('aria-current')
  })

  it('home is active only on /', () => {
    render(<Header {...base} />)
    expect(screen.getByRole('link', { name: 'Anasayfa' })).toHaveAttribute('aria-current', 'page')
  })

  it('shows the logo with the site name', () => {
    render(<Header {...base} />)
    expect(screen.getByRole('img', { name: /Ordu Gastronomi Festivali/ })).toHaveAttribute('src', '/media/logo.png')
    expect(screen.getByText('ORDU GASTRONOMİ')).toBeInTheDocument()
  })

  it('falls back to the site name text when there is no logo', () => {
    render(<Header {...base} logoUrl={null} siteName="GastroOrdu" />)
    expect(screen.queryByRole('img')).toBeNull()
    expect(screen.getByText('GASTROORDU')).toBeInTheDocument()
  })

  it('renders the top bar text and socials when given', () => {
    render(<Header {...base} topBar={{ text: 'Tayfun Gürsoy Parkı', socials: [{ label: 'Instagram', href: 'https://instagram.com/x' }] }} />)
    expect(screen.getByText('Tayfun Gürsoy Parkı')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Instagram' })).toHaveAttribute('href', 'https://instagram.com/x')
  })

  it('has a search link on every screen size', () => {
    render(<Header {...base} />)
    const link = screen.getByRole('link', { name: 'Sitede ara' })
    expect(link).toHaveAttribute('href', '/arama')
    expect(link).not.toHaveAttribute('aria-current')
    expect(link.closest('nav')).toBeNull()
  })

  it('marks the search link as current on /arama', () => {
    nav.usePathname.mockReturnValue('/arama')
    render(<Header {...base} />)
    expect(screen.getByRole('link', { name: 'Sitede ara' })).toHaveAttribute('aria-current', 'page')
  })

  it('sticks to the top of the page and leaves no measured spacer behind', () => {
    const { container } = render(<Header {...base} />)
    const bar = container.firstElementChild as HTMLElement
    expect(bar.className).toContain('sticky')
    expect(bar.className).not.toContain('fixed')
    expect(container.children).toHaveLength(1)
    expect(container.querySelector('[style*="height"]')).toBeNull()
  })

  it('floats the phone menu over the page, under the bar', async () => {
    const { default: userEvent } = await import('@testing-library/user-event')
    const { container } = render(<Header {...base} />)
    await userEvent.click(screen.getByRole('button', { name: 'Menü' }))
    const menuNav = Array.from(container.querySelectorAll('nav')).find((n) => n.className.includes('lg:hidden'))!
    expect(menuNav.className).toContain('absolute')
    expect(menuNav.className).toContain('top-full')
  })

  describe('open phone menu', () => {
    const toggle = () => screen.getByRole('button', { name: 'Menü' })
    const openMenu = () => {
      fireEvent.click(toggle())
      expect(toggle()).toHaveAttribute('aria-expanded', 'true')
    }
    /** jsdom cannot follow links. */
    const tap = (el: HTMLElement) => {
      const click = createEvent.click(el)
      click.preventDefault()
      fireEvent(el, click)
    }

    it.each([
      ['the magnifier', 'Sitede ara'],
      ['the logo', /Ordu Gastronomi Festivali logosu/],
    ])('closes on %s, also when that page is already open', (_, name) => {
      render(<Header {...base} />)
      openMenu()
      tap(screen.getByRole('link', { name }))
      expect(toggle()).toHaveAttribute('aria-expanded', 'false')
    })

    it('closes when the path changes, and stays closed on the way back', () => {
      const { rerender } = render(<Header {...base} />)
      openMenu()
      nav.usePathname.mockReturnValue('/haberler')
      rerender(<Header {...base} />)
      expect(toggle()).toHaveAttribute('aria-expanded', 'false')
      nav.usePathname.mockReturnValue('/')
      rerender(<Header {...base} />)
      expect(toggle()).toHaveAttribute('aria-expanded', 'false')
    })
  })

  it('keeps the whole sticky bar, address line and phone menu included, in the page header', () => {
    render(<Header {...base} topBar={{ text: 'Tayfun Gürsoy Parkı', socials: [] }} />)
    fireEvent.click(screen.getByRole('button', { name: 'Menü' }))
    const header = screen.getByRole('banner') // exactly one
    expect(header.className).toContain('sticky')
    expect(within(header).getByText('Tayfun Gürsoy Parkı')).toBeInTheDocument()
    expect(within(header).getAllByRole('navigation')).toHaveLength(2)
  })
})
