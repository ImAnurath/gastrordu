import { act, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const { provider, nav } = vi.hoisted(() => ({
  provider: vi.fn<(props: Record<string, unknown>) => null>(() => null),
  nav: { usePathname: vi.fn(() => '/etkinlikler') },
}))
vi.mock('@serwist/turbopack/react', () => ({ SerwistProvider: provider }))
vi.mock('next/navigation', () => nav)

import { ServiceWorker } from '../ServiceWorker'

const lastProps = () => provider.mock.calls.at(-1)![0]

beforeEach(() => {
  provider.mockClear()
  nav.usePathname.mockReturnValue('/etkinlikler')
})

afterEach(() => {
  document.head.querySelectorAll('meta[name="gastro-offline-copy"]').forEach((m) => m.remove())
})

describe('ServiceWorker', () => {
  it('registers /serwist/sw.js without caching every client navigation', () => {
    render(<ServiceWorker />)
    expect(provider.mock.calls[0][0]).toMatchObject({ swUrl: '/serwist/sw.js', cacheOnNavigation: false })
  })

  // A reload on a fresh page would throw away a half-typed "Sorunu bildir" note.
  it('does not reload a fresh page when the connection returns', () => {
    render(<ServiceWorker />)
    expect(lastProps().reloadOnOnline).toBe(false)
  })

  it('reloads a saved copy when the connection returns, but not after moving to another page', () => {
    document.head.insertAdjacentHTML('beforeend', '<meta name="gastro-offline-copy" content="1">')
    const { rerender } = render(<ServiceWorker />)
    expect(lastProps().reloadOnOnline).toBe(true)
    nav.usePathname.mockReturnValue('/haberler')
    rerender(<ServiceWorker />)
    expect(lastProps().reloadOnOnline).toBe(false)
  })
})

describe('asking the worker to save pages ahead', () => {
  const postMessage = vi.fn()
  const update = vi.fn()
  let container: EventTarget & { ready?: Promise<unknown> }

  beforeEach(() => {
    vi.useFakeTimers()
    postMessage.mockClear()
    update.mockReset().mockResolvedValue(undefined)
    container = Object.assign(new EventTarget(), { ready: Promise.resolve({ active: { postMessage }, update }) })
    Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: container })
  })
  afterEach(() => {
    vi.useRealTimers()
    delete (navigator as { serviceWorker?: unknown }).serviceWorker
  })

  const idle = () => act(() => vi.advanceTimersByTimeAsync(5000))
  const newWorker = () =>
    act(async () => {
      container.dispatchEvent(new Event('controllerchange'))
    })

  it('asks once the page is idle and the worker is ready', async () => {
    render(<ServiceWorker />)
    expect(postMessage).not.toHaveBeenCalled()
    await idle()
    expect(postMessage.mock.calls).toEqual([[{ type: 'gastro-warm' }]])
  })

  // After a deploy the first message may have reached the old worker.
  it('asks again when a new worker takes over', async () => {
    render(<ServiceWorker />)
    await idle()
    postMessage.mockClear()
    await newWorker()
    expect(postMessage.mock.calls).toEqual([[{ type: 'gastro-warm' }]])
  })

  // The browser's own check can come too late for a short visit; the kill switch relies on this.
  it('looks for a new worker once per page load, not again when one takes over', async () => {
    render(<ServiceWorker />)
    expect(update).not.toHaveBeenCalled()
    await idle()
    expect(update).toHaveBeenCalledTimes(1)
    await newWorker()
    expect(update).toHaveBeenCalledTimes(1)
  })

  it('still asks to save pages when the check for a new worker fails (offline)', async () => {
    update.mockRejectedValue(new TypeError('offline'))
    render(<ServiceWorker />)
    await idle()
    expect(postMessage).toHaveBeenCalledTimes(1)
  })

  it('asks nothing after it is removed, and stops listening', async () => {
    const added = vi.spyOn(container, 'addEventListener')
    const removed = vi.spyOn(container, 'removeEventListener')
    const { unmount } = render(<ServiceWorker />)
    unmount()
    expect(added).toHaveBeenCalledWith('controllerchange', expect.any(Function))
    expect(removed.mock.calls).toEqual(added.mock.calls)
    await idle()
    await newWorker()
    expect(postMessage).not.toHaveBeenCalled()
    expect(update).not.toHaveBeenCalled()
  })
})
