import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { hydrateRoot } from 'react-dom/client'
import { renderToStaticMarkup, renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Event } from '@/payload-types'
import { ProgramView } from '@/blocks/program/View'

const SLUG = 'ordu-2026'
const KEY = `gastroordu:programim:${SLUG}`
const event = { slug: SLUG, title: 'Gastro Ordu 2026', venue: 'Boztepe' }
const program = [
  { id: 'p1', date: '2026-07-18T00:00:00.000Z', time: '10:00', title: 'Açılış', location: 'Ana sahne' },
  { id: 'p2', date: '2026-07-18T00:00:00.000Z', time: '12:00', title: 'Pide yarışması' },
  { id: 'p3', date: '2026-07-18T00:00:00.000Z', time: '15:00', title: 'Konser' },
  { id: 'p4', date: '2026-07-19T00:00:00.000Z', time: '11:00', title: 'Kapanış' },
] as NonNullable<Event['program']>

// 10:30 in Istanbul (UTC+3) on the first festival day: "Açılış" is on, "Pide yarışması" is next.
const DURING = new Date('2026-07-18T07:30:00.000Z')
const OUTSIDE = new Date('2026-12-10T09:00:00.000Z')

const view = () => <ProgramView title="Program" program={program} event={event} />
const itemOf = (title: string) => screen.getByText(title).closest('li') as HTMLElement

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.restoreAllMocks()
  localStorage.clear()
})

describe('ProgramView with event context', () => {
  it('shows the now/next bar and marks the current item', () => {
    vi.setSystemTime(DURING)
    render(view())
    const bar = screen.getByRole('status')
    expect(bar).toHaveTextContent('Şimdi: Açılış · Ana sahne')
    expect(bar).toHaveTextContent('Sırada: 12:00 Pide yarışması')
    expect(within(itemOf('Açılış')).getByText('Şimdi')).toBeInTheDocument()
    expect(within(itemOf('Konser')).queryByText('Şimdi')).toBeNull()
  })

  it('shows no bar outside the event days', () => {
    vi.setSystemTime(OUTSIDE)
    render(view())
    expect(screen.queryByRole('status')).toBeNull()
    expect(screen.queryByText('Şimdi')).toBeNull()
  })

  it('reserves the star padding in the server HTML so nothing shifts after hydration', () => {
    const html = renderToStaticMarkup(view())
    expect(html.match(/pr-\[68px\]/g)?.length).toBe(program.length)
  })

  it('server HTML has no bar, no pill and no stars, but keeps the full-program link', () => {
    vi.setSystemTime(DURING)
    const html = renderToStaticMarkup(view())
    expect(html).toContain('Açılış')
    expect(html).not.toContain('Şimdi')
    expect(html).not.toContain('Sırada')
    expect(html).not.toContain('Programıma ekle')
    expect(html).toContain(`href="/etkinlikler/${SLUG}/takvim.ics"`)
    expect(html).toContain('Tüm programı takvime ekle')
  })

  it('hydrates the server HTML without errors and then fills in the bar', async () => {
    vi.setSystemTime(DURING)
    const errors = vi.spyOn(console, 'error')
    const container = document.createElement('div')
    container.innerHTML = renderToString(view())
    document.body.appendChild(container)
    const root = await act(async () => hydrateRoot(container, view()))
    expect(errors).not.toHaveBeenCalled()
    expect(within(container).getByRole('status')).toHaveTextContent('Şimdi: Açılış')
    act(() => root.unmount())
    container.remove()
  })

  it('stars two items and filters the list down to them', () => {
    vi.setSystemTime(OUTSIDE)
    render(view())
    expect(screen.queryByRole('button', { name: /Sadece programım/ })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Takvime ekle' })).toBeNull()

    const star = (title: string) => within(itemOf(title)).getByRole('button', { name: 'Programıma ekle' })
    fireEvent.click(star('Açılış'))
    fireEvent.click(star('Kapanış'))
    expect(within(itemOf('Açılış')).getByRole('button', { name: 'Programımdan çıkar' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )

    const filter = screen.getByRole('button', { name: 'Sadece programım (2)' })
    fireEvent.click(filter)
    expect(filter).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getAllByRole('listitem').map((li) => within(li).getByText(/Açılış|Kapanış/).textContent)).toEqual([
      'Açılış',
      'Kapanış',
    ])
    expect(screen.queryByText('Konser')).toBeNull()

    fireEvent.click(filter)
    expect(screen.getAllByRole('listitem')).toHaveLength(4)
  })

  it('ignores a stale starred id in the count', () => {
    vi.setSystemTime(OUTSIDE)
    localStorage.setItem(KEY, JSON.stringify(['p3', 'silinmis']))
    render(view())
    expect(screen.getByRole('button', { name: 'Sadece programım (1)' })).toBeInTheDocument()
  })

  it('downloads the starred items as an .ics file', async () => {
    vi.setSystemTime(OUTSIDE)
    localStorage.setItem(KEY, JSON.stringify(['p1', 'p3']))
    // jsdom has no object URLs.
    const createObjectURL = vi.fn<(blob: Blob) => string>(() => 'blob:programim')
    const revokeObjectURL = vi.fn()
    Object.assign(URL, { createObjectURL, revokeObjectURL })
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      expect(this.download).toBe(`${SLUG}-programim.ics`)
      expect(this.href).toBe('blob:programim')
    })
    render(view())
    fireEvent.click(screen.getByRole('button', { name: 'Takvime ekle' }))
    expect(click).toHaveBeenCalledTimes(1)
    const ics = await createObjectURL.mock.calls[0][0].text()
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(2)
    expect(ics).toContain('SUMMARY:Açılış')
    expect(ics).toContain('SUMMARY:Konser')
    // "Açılış" lasts until the next program item (12:00), not the next starred one.
    expect(ics).toContain('DTEND:20260718T090000Z')
    expect(ics).toContain(`URL:${window.location.origin}/etkinlikler/ordu-2026`)
    await new Promise((r) => setTimeout(r, 0))
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:programim')
    Reflect.deleteProperty(URL, 'createObjectURL')
    Reflect.deleteProperty(URL, 'revokeObjectURL')
  })

  it('hides stars, filter and "Takvime ekle" when storage is unavailable', () => {
    vi.setSystemTime(OUTSIDE)
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('denied', 'SecurityError')
    })
    render(view())
    expect(screen.queryByRole('button', { name: 'Programıma ekle' })).toBeNull()
    expect(screen.queryByRole('button', { name: /Sadece programım/ })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Takvime ekle' })).toBeNull()
    expect(screen.getByRole('link', { name: 'Tüm programı takvime ekle' })).toHaveAttribute(
      'href',
      `/etkinlikler/${SLUG}/takvim.ics`,
    )
  })
})
