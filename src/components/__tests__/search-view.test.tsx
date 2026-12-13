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
    const address = () => window.location.pathname + window.location.search
    await waitFor(() => expect(address()).toBe('/arama?q=findik'), { timeout: 2000 })
    expect(replace).toHaveBeenCalled()
    expect(push).not.toHaveBeenCalled()
    fireEvent.change(box(), { target: { value: '' } })
    await waitFor(() => expect(address()).toBe('/arama'), { timeout: 2000 })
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
    const fetchMock = vi.fn().mockRejectedValueOnce(new Error('offline')).mockRejectedValueOnce(new Error('nothing kept')).mockImplementation(okFetch())
    vi.stubGlobal('fetch', fetchMock)
    render(<SearchView />)
    expect(await screen.findByText('Arama şu an çalışmıyor. İnternet bağlantınızı kontrol edip tekrar deneyin.')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Tekrar dene' }))
    expect(await screen.findByRole('link', { name: /Pide Yarışması/ })).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(3)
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

  it('uses the copy the browser kept when the server cannot be reached', async () => {
    nav.q = 'pide'
    const fetchMock = vi.fn(async (_url: string, init?: RequestInit) => {
      if (init?.cache !== 'force-cache') throw new TypeError('Failed to fetch')
      return { ok: true, json: async () => ({ entries }) } as unknown as Response
    })
    vi.stubGlobal('fetch', fetchMock)
    render(<SearchView />)
    expect(await screen.findByRole('link', { name: /Pide Yarışması/ })).toBeInTheDocument()
    expect(fetchMock.mock.calls.map(([, init]) => init?.cache)).toEqual(['no-cache', 'force-cache'])
  })

  it('asks the server again instead of using a copy the browser kept', async () => {
    render(<SearchView />)
    await waitFor(() => expect(fetch).toHaveBeenCalledWith('/arama-indeks.json', expect.objectContaining({ cache: 'no-cache' })))
  })

  // Safari throws after 100 address changes in 30 s, and Next repeats each one: 2 per write.
  it('keeps slow, long typing far below the number of address changes Safari allows', async () => {
    vi.useFakeTimers()
    const replace = vi.spyOn(window.history, 'replaceState')
    try {
      render(<SearchView />)
      for (let i = 1; i <= 75; i++) {
        fireEvent.change(box(), { target: { value: 'a'.repeat(i) } })
        act(() => void vi.advanceTimersByTime(400))
      }
      expect(replace.mock.calls.length).toBeLessThanOrEqual(30)
      act(() => void vi.advanceTimersByTime(2000))
      expect(window.location.search).toBe(`?q=${'a'.repeat(75)}`)
    } finally {
      replace.mockRestore()
      vi.useRealTimers()
    }
  })

  it('keeps working when the browser refuses to change the address', async () => {
    const replace = vi.spyOn(window.history, 'replaceState').mockImplementation(() => {
      throw new DOMException('too many calls', 'SecurityError')
    })
    try {
      render(<SearchView />)
      await userEvent.type(box(), 'findik')
      fireEvent.submit(screen.getByRole('search'))
      expect(replace).toHaveBeenCalled()
      expect(await screen.findByRole('link', { name: /Fındık hasadı/ })).toBeInTheDocument()
    } finally {
      replace.mockRestore()
    }
  })

  it('writes the address before a result is opened, so Back finds the search again', async () => {
    render(<SearchView />)
    await userEvent.type(box(), 'findik')
    const link = await screen.findByRole('link', { name: /Fındık hasadı/ })
    link.addEventListener('click', (e) => e.preventDefault())
    fireEvent.click(link)
    expect(window.location.search).toBe('?q=findik')
  })

  it('does not write the address once the visitor has left the page', async () => {
    vi.useFakeTimers()
    try {
      const { unmount } = render(<SearchView />)
      fireEvent.change(box(), { target: { value: 'findik' } })
      unmount()
      window.history.replaceState(null, '', '/haberler')
      vi.advanceTimersByTime(5000)
      expect(window.location.pathname + window.location.search).toBe('/haberler')
    } finally {
      vi.useRealTimers()
    }
  })

  it('uses the kept copy after 3 seconds without an answer (weak signal)', async () => {
    vi.useFakeTimers()
    try {
      nav.q = 'pide'
      const fetchMock = vi.fn((_url: string, init?: RequestInit) =>
        init?.cache === 'force-cache'
          ? Promise.resolve({ ok: true, json: async () => ({ entries }) } as unknown as Response)
          : new Promise<Response>((_, reject) => init?.signal?.addEventListener('abort', () => reject(new DOMException('', 'AbortError')))),
      )
      vi.stubGlobal('fetch', fetchMock)
      render(<SearchView />)
      await act(() => vi.advanceTimersByTimeAsync(2900))
      expect(screen.getByRole('status')).toHaveTextContent('Aranıyor…')
      await act(() => vi.advanceTimersByTimeAsync(200))
      expect(screen.getByRole('link', { name: /Pide Yarışması/ })).toBeInTheDocument()
    } finally {
      vi.useRealTimers()
    }
  })

  const pides = (n: number): SearchEntry[] =>
    Array.from({ length: n }, (_, i) => ({ ...entries[1], href: `/haberler/${i}`, title: `Pide ${i}`, sort: n - i }))
  const useEntries = (list: SearchEntry[]) =>
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => ({ entries: list }) }) as unknown as Response))
  const LIMIT_NOTE = 'İlk 50 sonuç gösteriliyor. Aramanızı daraltmak için bir sözcük daha ekleyin.'

  it('shows the first 50 of many results and says so; the status keeps the full number', async () => {
    useEntries(pides(51))
    nav.q = 'pide'
    render(<SearchView />)
    expect(await screen.findByText(LIMIT_NOTE)).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(50)
    expect(screen.getByRole('status')).toHaveTextContent('51 sonuç bulundu')
  })

  it('shows all 50 of 50 results without the note', async () => {
    useEntries(pides(50))
    nav.q = 'pide'
    render(<SearchView />)
    expect(await screen.findAllByRole('listitem')).toHaveLength(50)
    expect(screen.queryByText(LIMIT_NOTE)).toBeNull()
  })

  it('reads the body texts once, not again on every letter', async () => {
    let reads = 0
    const counted = { ...entries[2] }
    Object.defineProperty(counted, 'text', { get: () => (reads++, 'gövde') })
    useEntries([entries[0], counted])
    render(<SearchView />)
    await userEvent.type(box(), 'pi')
    await screen.findByRole('link', { name: /Pide Yarışması/ })
    const after = reads
    expect(after).toBeGreaterThan(0)
    await userEvent.type(box(), 'de yaris')
    expect(screen.getByRole('status')).toHaveTextContent('1 sonuç bulundu')
    expect(reads).toBe(after)
  })

  it('lets long unbroken words wrap in the query, the titles and the snippets', async () => {
    const long = 'a'.repeat(100)
    useEntries([{ ...entries[0], title: long, summary: long }])
    nav.q = long
    const { unmount } = render(<SearchView />)
    const link = await screen.findByRole('link', { name: new RegExp(long) })
    expect(link.className).toContain('[overflow-wrap:anywhere]')
    unmount()
    nav.q = 'b'.repeat(100)
    render(<SearchView />)
    expect((await screen.findByText(/için sonuç bulunamadı/)).className).toContain('[overflow-wrap:anywhere]')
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
