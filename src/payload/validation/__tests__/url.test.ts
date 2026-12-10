import { describe, expect, it } from 'vitest'
import { resolveLinkHref } from '../../fields/link'
import { isSafeUrl, validateUrl } from '../url'

describe('validateUrl required handling', () => {
  it('rejects empty when required', () => {
    expect(validateUrl()('', { required: true })).toBe('Bu alan zorunludur.')
    expect(validateUrl()(undefined, { required: true })).toBe('Bu alan zorunludur.')
  })
  it('allows empty when optional', () => {
    expect(validateUrl()('', { required: false })).toBe(true)
  })
  it('requiredWhen follows sibling data', () => {
    const v = validateUrl({ requiredWhen: (s) => (s as { type?: string }).type === 'external' })
    expect(v('', { siblingData: { type: 'external' } })).toBe('Bu alan zorunludur.')
    expect(v('', { siblingData: { type: 'internal' } })).toBe(true)
  })
})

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

describe('isSafeUrl allowRelative', () => {
  it('accepts site paths only when asked', () => {
    expect(isSafeUrl('/etkinlikler')).toBe(false)
    expect(isSafeUrl('/etkinlikler#program', { allowRelative: true })).toBe(true)
  })
  it.each(['//evil.com', '/\\evil.com', '/a b', '/a\nb', 'etkinlikler'])('rejects %j', (v) => {
    expect(isSafeUrl(v, { allowRelative: true })).toBe(false)
  })
  it('resolveLinkHref passes through relative external links', () => {
    expect(resolveLinkHref({ type: 'external', url: '/etkinlikler' })).toBe('/etkinlikler')
    expect(resolveLinkHref({ type: 'external', url: '//evil.com' })).toBeNull()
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
