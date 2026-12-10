import { describe, expect, it } from 'vitest'
import { resolveLinkHref } from '../../fields/link'
import { isSafeUrl } from '../url'

describe('isSafeUrl', () => {
  it.each([
    'javascript:alert(1)',
    ' javascript:alert(1)',
    'JaVaScRiPt:alert(1)',
    'data:text/html,<script>',
    'vbscript:msgbox(1)',
    '/relative/path',
    'garbage string',
    '',
    'mailto:a@b.com',
  ])('rejects %j', (v) => {
    expect(isSafeUrl(v)).toBe(false)
  })

  it('accepts http and https', () => {
    expect(isSafeUrl('https://ordu.bel.tr')).toBe(true)
    expect(isSafeUrl('http://example.com/a?b=1')).toBe(true)
  })

  it('allows mailto/tel only when asked', () => {
    expect(isSafeUrl('mailto:a@b.com', { allowMailTel: true })).toBe(true)
    expect(isSafeUrl('tel:+904520000000', { allowMailTel: true })).toBe(true)
    expect(isSafeUrl('javascript:alert(1)', { allowMailTel: true })).toBe(false)
  })
})

describe('resolveLinkHref', () => {
  it('returns null for unsafe external urls', () => {
    expect(resolveLinkHref({ type: 'external', url: 'javascript:alert(1)' })).toBeNull()
  })
  it('returns safe external urls', () => {
    expect(resolveLinkHref({ type: 'external', url: 'https://a.com' })).toBe('https://a.com')
  })
})
