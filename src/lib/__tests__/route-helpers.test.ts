import { describe, expect, it, vi } from 'vitest'

vi.mock('next/headers', () => ({ draftMode: vi.fn() }))

import { DEFAULT_DESCRIPTION, metadataFor, siteDescription } from '../route-helpers'

describe('metadataFor share images', () => {
  it('an uploaded image always wins over the generated one', () => {
    const m = metadataFor(null, { title: 'T', image: { url: '/a.jpg', sizes: {} } as never }, '/og/haber/x')
    expect(m.openGraph?.images).toEqual([{ url: '/a.jpg' }])
    expect(m.twitter).toMatchObject({ card: 'summary_large_image' })
  })
  it('uses the generated image when nothing was uploaded', () => {
    const m = metadataFor(null, { title: 'T' }, '/og/haber/x?v=1')
    expect(m.openGraph?.images).toEqual([{ url: '/og/haber/x?v=1' }])
    expect(m.twitter).toMatchObject({ card: 'summary_large_image' })
  })
  it('has no image and no twitter card without any image', () => {
    const m = metadataFor(null, { title: 'T' })
    expect(m.openGraph?.images).toBeUndefined()
    expect(m.twitter).toBeUndefined()
  })
})

describe('siteDescription', () => {
  it('uses the footer text as it is when it is short', () => {
    expect(siteDescription('Ordu\'nun   en iyi\nlezzetleri.')).toBe("Ordu'nun en iyi lezzetleri.")
  })
  it('cuts a long text at a word end within 160 characters', () => {
    const about = Array.from({ length: 60 }, (_, i) => `kelime${i}`).join(' ')
    const d = siteDescription(about)
    expect(d.length).toBeLessThanOrEqual(160)
    expect(d.length).toBeGreaterThan(140)
    expect(about.startsWith(d)).toBe(true)
    expect(about[d.length]).toBe(' ')
  })
  it('keeps a text of exactly 160 characters whole', () => {
    expect(siteDescription('a'.repeat(160))).toBe('a'.repeat(160))
  })
  it('cuts a long text with no spaces at 160 characters', () => {
    expect(siteDescription('a'.repeat(300))).toBe('a'.repeat(160))
  })
  it('never splits a surrogate pair', () => {
    const d = siteDescription(`a${'😀'.repeat(100)}`)
    expect(d).toBe(`a${'😀'.repeat(79)}`)
  })
  it('falls back to a fixed sentence without a footer text', () => {
    for (const about of [null, undefined, '', '  \n ']) expect(siteDescription(about)).toBe(DEFAULT_DESCRIPTION)
  })
})
