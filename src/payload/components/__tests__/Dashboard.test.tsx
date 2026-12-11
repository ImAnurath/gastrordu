import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Dashboard } from '../Dashboard'

const payloadWith = (docs: { id: number }[]) =>
  ({ find: vi.fn().mockResolvedValue({ docs }) }) as never

const hrefOf = (name: RegExp) => screen.getByRole('link', { name }).getAttribute('href')

describe('Dashboard', () => {
  it('links the four shortcuts, home page by id', async () => {
    render(await Dashboard({ payload: payloadWith([{ id: 7 }]) }))
    expect(hrefOf(/Ana sayfayı düzenle/)).toBe('/admin/collections/pages/7')
    expect(hrefOf(/Yeni etkinlik ekle/)).toBe('/admin/collections/events/create')
    expect(hrefOf(/Yeni haber ekle/)).toBe('/admin/collections/news/create')
    expect(hrefOf(/Medya yükle/)).toBe('/admin/collections/media/create')
  })

  it('falls back to a slug filter when the home page cannot be found', async () => {
    render(await Dashboard({ payload: payloadWith([]) }))
    expect(hrefOf(/Ana sayfayı düzenle/)).toBe('/admin/collections/pages?where[slug][equals]=home')
  })

  it('falls back to the filter when the lookup throws', async () => {
    const payload = { find: vi.fn().mockRejectedValue(new Error('db')) } as never
    render(await Dashboard({ payload }))
    expect(hrefOf(/Ana sayfayı düzenle/)).toBe('/admin/collections/pages?where[slug][equals]=home')
  })

  it('explains how to undo a mistake', async () => {
    const { container } = render(await Dashboard({ payload: payloadWith([{ id: 1 }]) }))
    // Words around the bold button label must keep their separating spaces.
    expect(container.textContent).toContain('Bu sürüme geri döndür düğmesine basın')
    expect(container.textContent).toContain('Taslak olarak geri yükle seçeneğini kullanın')
    expect(screen.getByText(/Hata yaptım, nasıl geri alırım\?/)).toBeInTheDocument()
    expect(screen.getByText(/Sürümler/)).toBeInTheDocument()
    // Must match Payload's real restore controls (Turkish UI), not a generic "Geri yükle".
    expect(screen.getByText(/Bu sürüme geri döndür/)).toBeInTheDocument()
    expect(screen.getByText(/Taslak olarak geri yükle/)).toBeInTheDocument()
  })
})
