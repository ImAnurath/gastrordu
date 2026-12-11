import { render } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

const { provider } = vi.hoisted(() => ({ provider: vi.fn<(props: Record<string, unknown>) => null>(() => null) }))
vi.mock('@serwist/turbopack/react', () => ({ SerwistProvider: provider }))

import { ServiceWorker } from '../ServiceWorker'

describe('ServiceWorker', () => {
  it('registers /serwist/sw.js without caching every client navigation', () => {
    render(<ServiceWorker />)
    expect(provider.mock.calls[0][0]).toMatchObject({ swUrl: '/serwist/sw.js', cacheOnNavigation: false })
  })
})
