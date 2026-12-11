import { describe, expect, it, vi } from 'vitest'

vi.mock('next/headers', () => ({ draftMode: vi.fn() }))

import { metadataFor } from '../route-helpers'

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
