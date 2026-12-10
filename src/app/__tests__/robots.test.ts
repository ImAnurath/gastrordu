import { describe, expect, it } from 'vitest'
import robots from '../robots'

describe('robots', () => {
  it('allows the site and disallows admin, api and preview routes', () => {
    const r = robots()
    const rule = Array.isArray(r.rules) ? r.rules[0] : r.rules
    expect(rule.userAgent).toBe('*')
    expect(rule.allow).toBe('/')
    expect(rule.disallow).toEqual(['/admin', '/api', '/next'])
  })
})
