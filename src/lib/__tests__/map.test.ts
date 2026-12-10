import { describe, it, expect } from 'vitest'
import { extractMapEmbedUrl, isGoogleMapsEmbed, validateMapEmbedUrl } from '../map'

describe('isGoogleMapsEmbed', () => {
  it('accepts a Google Maps embed URL', () => {
    expect(isGoogleMapsEmbed('https://www.google.com/maps/embed?pb=!1m18!1m12')).toBe(true)
  })
  it.each([
    'https://maps.google.com/maps/embed?pb=1',
    'https://www.google.com.evil.io/maps/embed?x',
    'https://www.google.com@evil.io/maps/embed?x',
    'https://www.google.com:8443/maps/embed?x',
    'http://www.google.com/maps/embed?x',
    'https://www.google.com/maps?q=ordu',
    'https://www.google.com/maps/embedded',
    ' https://www.google.com/maps/embed?x',
    'javascript:alert(1)',
    '',
    'not a url',
  ])('rejects %s', (u) => {
    expect(isGoogleMapsEmbed(u)).toBe(false)
  })
  it('rejects non-strings', () => {
    expect(isGoogleMapsEmbed(undefined as never)).toBe(false)
  })
})

describe('extractMapEmbedUrl', () => {
  const src = 'https://www.google.com/maps/embed?pb=!1m18&hl=tr'
  it('extracts src from a pasted iframe snippet', () => {
    expect(extractMapEmbedUrl(`<iframe src="${src.replace('&', '&amp;')}" width="600" loading="lazy"></iframe>`)).toBe(src)
    expect(extractMapEmbedUrl(`<iframe width="600" src='${src}'></iframe>`)).toBe(src)
  })
  it('trims plain URLs and passes other values through', () => {
    expect(extractMapEmbedUrl(`  ${src}  `)).toBe(src)
    expect(extractMapEmbedUrl('junk')).toBe('junk')
    expect(extractMapEmbedUrl(null)).toBeNull()
  })
})

describe('validateMapEmbedUrl', () => {
  it('allows empty, accepts embeds, rejects others with a Turkish message', () => {
    expect(validateMapEmbedUrl('')).toBe(true)
    expect(validateMapEmbedUrl(undefined)).toBe(true)
    expect(validateMapEmbedUrl('https://www.google.com/maps/embed?pb=1')).toBe(true)
    expect(validateMapEmbedUrl('https://evil.io/x')).toMatch(/Haritayı yerleştir/)
  })
})
