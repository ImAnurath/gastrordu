import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

const nav = vi.hoisted(() => ({ q: '' }))
vi.mock('next/navigation', () => ({ useSearchParams: () => new URLSearchParams(nav.q ? `q=${nav.q}` : '') }))

import { SearchView } from '../SearchView'
import type { SearchEntry } from '@/lib/search'

const entries: SearchEntry[] = [
  { kind: 'event', href: '/etkinlikler/a', title: 'Pide Yarışması', dateLabel: '1 Ağustos 2026', sort: 3, summary: 'En iyi pide', text: '' },
  { kind: 'news', href: '/haberler/b', title: 'Pide ustaları', dateLabel: '2 Temmuz 2026', sort: 2, summary: '', text: '' },
  { kind: 'news', href: '/haberler/c', title: 'Fındık hasadı', dateLabel: '3 Temmuz 2026', sort: 1, summary: 'Pide ile ilgisi yok', text: '' },
]

const okFetch = () => vi.fn(async () => ({ ok: true, json: async () => ({ entries }) }) as unknown as Response)
const box = () => screen.getByRole('searchbox', { name: 'Haberlerde ve etkinliklerde arayın' })

beforeEach(() => {
  nav.q = ''
  vi.stubGlobal('fetch', okFetch())
  window.history.replaceState(null, '', '/arama')
})
afterEach(() => vi.unstubAllGlobals())

describe('SearchView', () => {
  it('fills the box from ?q= and shows the results', async () => {
    nav.q = 'pide'
    render(<SearchView />)
    expect(box()).toHaveValue('pide')
    expect(await screen.findByRole('link', { name: /Pide Yarışması/ })).toHaveAttribute('href', '/etkinlikler/a')
    expect(screen.getByRole('status')).toHaveTextContent('3 sonuç bulundu')
    expect(screen.getByText('Etkinlik')).toBeInTheDocument()
    expect(document.querySelectorAll('mark').length).toBeGreaterThan(0)
  })

  it('updates the list and the address as you type, without new history entries', async () => {
    const push = vi.spyOn(window.history, 'pushState')
    const replace = vi.spyOn(window.history, 'replaceState')
    render(<SearchView />)
    await waitFor(() => expect(fetch).toHaveBeenCalled())
    await userEvent.type(box(), 'findik')
    expect(box()).toHaveValue('findik')
    expect(await screen.findByRole('link', { name: /Fındık hasadı/ })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /Pide Yarışması/ })).toBeNull()
    expect(screen.getByRole('status')).toHaveTextContent('1 sonuç bulundu')
    expect(window.location.pathname + window.location.search).toBe('/arama?q=findik')
    expect(replace).toHaveBeenCalled()
    expect(push).not.toHaveBeenCalled()
    fireEvent.change(box(), { target: { value: '' } })
    expect(window.location.pathname + window.location.search).toBe('/arama')
    push.mockRestore()
    replace.mockRestore()
  })

  it('submitting does not reload the page', async () => {
    render(<SearchView />)
    const form = screen.getByRole('search')
    const ev = new Event('submit', { bubbles: true, cancelable: true })
    act(() => {
      form.dispatchEvent(ev)
    })
    expect(ev.defaultPrevented).toBe(true)
  })

  it('says when nothing was found and points to the lists', async () => {
    nav.q = 'xyz'
    render(<SearchView />)
    expect(await screen.findByText('"xyz" için sonuç bulunamadı.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Etkinlikler' })).toHaveAttribute('href', '/etkinlikler')
    expect(screen.getByRole('link', { name: 'Haberler' })).toHaveAttribute('href', '/haberler')
  })

  it('focuses the box when there is no query', () => {
    render(<SearchView />)
    expect(box()).toHaveFocus()
  })

  it('shows an error and fetches again on "Tekrar dene"', async () => {
    nav.q = 'pide'
    const fetchMock = vi.fn().mockRejectedValueOnce(new Error('offline')).mockImplementation(okFetch())
    vi.stubGlobal('fetch', fetchMock)
    render(<SearchView />)
    expect(await screen.findByText('Arama şu an çalışmıyor. İnternet bağlantınızı kontrol edip tekrar deneyin.')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Tekrar dene' }))
    expect(await screen.findByRole('link', { name: /Pide Yarışması/ })).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('treats a non-ok answer as a failure', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, json: async () => ({}) }) as unknown as Response))
    render(<SearchView />)
    expect(await screen.findByRole('button', { name: 'Tekrar dene' })).toBeInTheDocument()
  })

  it('asks for two letters instead of reporting no results', async () => {
    render(<SearchView />)
    await waitFor(() => expect(fetch).toHaveBeenCalled())
    await userEvent.type(box(), 'a')
    expect(screen.getByRole('status')).toHaveTextContent('En az iki harf yazın.')
    expect(screen.queryByText(/için sonuç bulunamadı/)).toBeNull()
    fireEvent.change(box(), { target: { value: '..' } })
    expect(screen.getByRole('status')).toHaveTextContent('En az iki harf yazın.')
    expect(screen.queryByText(/için sonuç bulunamadı/)).toBeNull()
  })

  it('announces "Sonuç bulunamadı" in the status line', async () => {
    nav.q = 'xyz'
    render(<SearchView />)
    await screen.findByText('"xyz" için sonuç bulunamadı.')
    expect(screen.getByRole('status')).toHaveTextContent('Sonuç bulunamadı')
  })

  it('follows the address when it changes by a link or Back', async () => {
    nav.q = 'pide'
    const { rerender } = render(<SearchView />)
    await screen.findByRole('link', { name: /Pide Yarışması/ })
    window.history.replaceState(null, '', '/arama')
    nav.q = ''
    rerender(<SearchView />)
    expect(box()).toHaveValue('')
    expect(screen.queryByRole('link', { name: /Pide Yarışması/ })).toBeNull()
    window.history.replaceState(null, '', '/arama?q=findik')
    nav.q = 'findik'
    rerender(<SearchView />)
    expect(box()).toHaveValue('findik')
    expect(await screen.findByRole('link', { name: /Fındık hasadı/ })).toBeInTheDocument()
  })

  it('asks the server again instead of using a copy the browser kept', async () => {
    render(<SearchView />)
    await waitFor(() => expect(fetch).toHaveBeenCalledWith('/arama-indeks.json', { cache: 'no-cache' }))
  })

  it('does not lose letters or a trailing space when the address catches up late', async () => {
    const { rerender } = render(<SearchView />)
    await waitFor(() => expect(fetch).toHaveBeenCalled())
    await userEvent.type(box(), 'pide ')
    // the router still reports an older value of what was typed
    nav.q = 'pid'
    rerender(<SearchView />)
    expect(box()).toHaveValue('pide ')
    nav.q = 'pide'
    rerender(<SearchView />)
    expect(box()).toHaveValue('pide ')
    await userEvent.type(box(), 'yar')
    expect(box()).toHaveValue('pide yar')
  })
})
