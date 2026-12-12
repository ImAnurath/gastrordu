import { act, fireEvent, render, screen } from '@testing-library/react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ShareButtons } from '../ShareButtons'

const U = 'https://gastroordu.com/haberler/a'

function setNav(key: 'share' | 'clipboard', value: unknown) {
  Object.defineProperty(navigator, key, { configurable: true, value })
}

afterEach(() => {
  vi.useRealTimers()
  setNav('share', undefined)
  setNav('clipboard', undefined)
})

describe('ShareButtons', () => {
  it('shows WhatsApp, Facebook, X and copy, with Turkish labels, opening safely in a new tab', () => {
    render(<ShareButtons url={U} title="T" />)
    for (const name of ['WhatsApp ile paylaş', "Facebook'ta paylaş", "X'te paylaş"]) {
      const a = screen.getByRole('link', { name })
      expect(a).toHaveAttribute('target', '_blank')
      expect(a).toHaveAttribute('rel', 'noopener noreferrer')
    }
    expect(screen.getByRole('button', { name: 'Bağlantıyı kopyala' })).toBeInTheDocument()
  })

  it('shows "Paylaş" only when the browser can share, and shares title and url', async () => {
    const { unmount } = render(<ShareButtons url={U} title="T" />)
    expect(screen.queryByRole('button', { name: 'Paylaş' })).toBeNull()
    unmount()
    const share = vi.fn().mockResolvedValue(undefined)
    setNav('share', share)
    render(<ShareButtons url={U} title="T" />)
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Paylaş' }))
    })
    expect(share).toHaveBeenCalledWith({ title: 'T', url: U })
  })

  it('copies the link and announces it', async () => {
    vi.useFakeTimers()
    const writeText = vi.fn().mockResolvedValue(undefined)
    setNav('clipboard', { writeText })
    render(<ShareButtons url={U} title="T" />)
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Bağlantıyı kopyala' }))
    })
    expect(writeText).toHaveBeenCalledWith(U)
    expect(screen.getByRole('status')).toHaveTextContent('Kopyalandı')
    act(() => {
      vi.advanceTimersByTime(2500)
    })
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
  })

  it('falls back to selecting the link when the clipboard is unavailable', async () => {
    render(<ShareButtons url={U} title="T" />)
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Bağlantıyı kopyala' }))
    })
    const input = screen.getByDisplayValue(U) as HTMLInputElement
    expect(input).toHaveAttribute('readonly')
    expect(input.selectionStart).toBe(0)
    expect(input.selectionEnd).toBe(U.length)
  })

  it('renders no "Paylaş" button on the server, even when the browser can share', () => {
    setNav('share', vi.fn())
    const html = renderToStaticMarkup(<ShareButtons url={U} title="T" />)
    expect(html).not.toContain('>Paylaş<')
    expect(html).toContain('WhatsApp ile paylaş')
  })
})
