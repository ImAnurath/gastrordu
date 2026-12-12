import { describe, expect, it } from 'vitest'
import { shareLinks } from '../share'

describe('shareLinks', () => {
  it('builds the share links', () => {
    const l = shareLinks('https://gastroordu.com/haberler/a', 'Pide & Şenlik')
    expect(l.whatsapp).toBe('https://wa.me/?text=Pide%20%26%20%C5%9Eenlik%20https%3A%2F%2Fgastroordu.com%2Fhaberler%2Fa')
    expect(l.facebook).toBe('https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Fgastroordu.com%2Fhaberler%2Fa')
    expect(l.x).toBe('https://x.com/intent/post?text=Pide%20%26%20%C5%9Eenlik&url=https%3A%2F%2Fgastroordu.com%2Fhaberler%2Fa')
  })
})
