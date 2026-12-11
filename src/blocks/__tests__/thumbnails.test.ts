import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { layoutBlocks } from '..'

const dir = path.join(process.cwd(), 'public', 'admin', 'blocks')

describe('block picker thumbnails', () => {
  it('covers every layout block', () => {
    expect(layoutBlocks).toHaveLength(17)
  })

  it.each(layoutBlocks.map((b) => [b.slug, b] as const))('%s has a small thumbnail', (slug, block) => {
    expect(block.imageURL).toBe(`/admin/blocks/${slug}.webp`)
    expect(block.imageAltText).toMatch(/ önizlemesi$/)
    const file = path.join(dir, `${slug}.webp`)
    expect(fs.existsSync(file)).toBe(true)
    expect(fs.statSync(file).size).toBeLessThan(60 * 1024)
  })
})
