import { describe, expect, it } from 'vitest'
import { CURATED_ALT, isSettingsEmpty } from '..'

describe('isSettingsEmpty', () => {
  it('is empty for a pristine global (default site name only)', () => {
    expect(isSettingsEmpty({ siteName: 'GastroOrdu', menu: [], footer: { quickLinks: [] }, sponsors: [], socials: [] })).toBe(true)
    expect(isSettingsEmpty({ contact: { address: '', phone: null } })).toBe(true)
  })
  it.each([
    ['a changed siteName', { siteName: 'Yeni Ad' }],
    ['a contact value', { contact: { phone: '0452' } }],
    ['a social link', { socials: [{ platform: 'instagram' }] }],
    ['a menu item', { menu: [{}] }],
    ['a logo', { logo: 1 }],
  ])('is non-empty with %s', (_n, settings) => {
    expect(isSettingsEmpty(settings)).toBe(false)
  })
})

describe('curated media alt text', () => {
  it('gives the 9 filename-derived images a real description', () => {
    expect(Object.keys(CURATED_ALT)).toHaveLength(9)
    for (const alt of Object.values(CURATED_ALT)) expect(alt.length).toBeGreaterThan(20)
  })
})
