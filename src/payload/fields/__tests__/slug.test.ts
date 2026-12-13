import { describe, expect, it } from 'vitest'
import { RESERVED_SLUGS, slugify, validateSlug } from '../slug'

describe('slugify', () => {
  it('transliterates Turkish characters', () => {
    expect(slugify('Ordu Yöresel Şölen İçin')).toBe('ordu-yoresel-solen-icin')
  })
  it('collapses and trims dashes', () => {
    expect(slugify('  Çağ — Güz  ')).toBe('cag-guz')
  })
})

describe('validateSlug', () => {
  it('reserves the search and system routes', () => {
    for (const s of ['arama', 'og', 'offline', 'serwist']) expect(RESERVED_SLUGS).toContain(s)
  })

  it('rejects reserved slugs', () => {
    expect(typeof validateSlug('festival', RESERVED_SLUGS)).toBe('string')
  })
  it('accepts free slugs', () => {
    expect(validateSlug('lezzetler', RESERVED_SLUGS)).toBe(true)
  })
  it('rejects non slug-shaped values', () => {
    expect(typeof validateSlug('Bad Slug', [])).toBe('string')
  })
})
