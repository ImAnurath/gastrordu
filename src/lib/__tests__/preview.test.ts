import { describe, expect, it } from 'vitest'
import { docPath, isSafeRedirectPath, previewUrl } from '../preview'

describe('isSafeRedirectPath', () => {
  it.each(['/', '/lezzetler', '/etkinlikler/2026-gastro-ordu-festivali', '/haberler/x?y=1#z'])('accepts %s', (p) => {
    expect(isSafeRedirectPath(p)).toBe(true)
  })
  it.each([
    null,
    '',
    'lezzetler',
    'https://evil.example',
    '//evil.example',
    '/\\evil.example',
    '/\t/evil.example',
    '/\n/evil.example',
    '/a\\b',
    'javascript:alert(1)',
  ])('rejects %j', (p) => {
    expect(isSafeRedirectPath(p)).toBe(false)
  })
})

describe('docPath / previewUrl', () => {
  it('maps docs to their public path', () => {
    expect(docPath('pages', 'home')).toBe('/')
    expect(docPath('pages', 'lezzetler')).toBe('/lezzetler')
    expect(docPath('events', 'e')).toBe('/etkinlikler/e')
    expect(docPath('news', 'n')).toBe('/haberler/n')
  })
  it('builds the preview route URL', () => {
    expect(previewUrl('events', 'e')).toBe('/next/preview?path=%2Fetkinlikler%2Fe')
  })
})
