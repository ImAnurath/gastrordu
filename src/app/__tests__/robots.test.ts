import { afterEach, describe, expect, it, vi } from 'vitest'
import robots from '../robots'

describe('robots', () => {
  afterEach(() => vi.unstubAllEnvs())

  it('allows the site and disallows admin, api and preview routes', () => {
    const r = robots()
    const rule = Array.isArray(r.rules) ? r.rules[0] : r.rules
    expect(rule.userAgent).toBe('*')
    expect(rule.allow).toBe('/')
    expect(rule.disallow).toEqual(['/admin', '/api', '/next'])
  })

  it('points at the sitemap', () => {
    vi.stubEnv('NEXT_PUBLIC_SERVER_URL', 'http://localhost:3000')
    expect(robots().sitemap).toBe('http://localhost:3000/sitemap.xml')
  })
})
