import { act, render, screen } from '@testing-library/react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it } from 'vitest'
import { OfflineBanner } from '../OfflineBanner'

function setOnLine(v: boolean) {
  Object.defineProperty(navigator, 'onLine', { configurable: true, value: v })
}

afterEach(() => {
  setOnLine(true)
  document.head.querySelectorAll('meta[name="gastro-offline-copy"]').forEach((m) => m.remove())
})

describe('OfflineBanner', () => {
  it('renders nothing online on a live page', () => {
    setOnLine(true)
    render(<OfflineBanner />)
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
  })

  it('says the page is a saved copy when the offline-copy meta is present', () => {
    document.head.insertAdjacentHTML('beforeend', '<meta name="gastro-offline-copy" content="1">')
    render(<OfflineBanner />)
    expect(screen.getByRole('status')).toHaveTextContent('Çevrimdışısınız. Bu sayfanın kaydedilmiş hâli gösteriliyor.')
  })

  it('appears when the browser goes offline and disappears when it is back', () => {
    render(<OfflineBanner />)
    act(() => {
      setOnLine(false)
      window.dispatchEvent(new Event('offline'))
    })
    expect(screen.getByRole('status')).toHaveTextContent('Çevrimdışısınız. Bazı bölümler çalışmayabilir.')
    act(() => {
      setOnLine(true)
      window.dispatchEvent(new Event('online'))
    })
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
  })

  it('renders only an empty live region on the server', () => {
    const html = renderToStaticMarkup(<OfflineBanner />)
    expect(html).toContain('role="status"')
    expect(html).not.toContain('Çevrimdışısınız')
  })
})
