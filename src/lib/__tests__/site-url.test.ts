import { afterEach, describe, expect, it, vi } from 'vitest'
import { siteUrl } from '../site-url'

afterEach(() => vi.unstubAllEnvs())

describe('siteUrl', () => {
  it('uses NEXT_PUBLIC_SERVER_URL without a trailing slash', () => {
    vi.stubEnv('NEXT_PUBLIC_SERVER_URL', 'https://gastroordu.com/')
    expect(siteUrl()).toBe('https://gastroordu.com')
  })

  it('falls back to localhost:3000 when unset', () => {
    vi.stubEnv('NEXT_PUBLIC_SERVER_URL', '')
    expect(siteUrl()).toBe('http://localhost:3000')
  })
})
