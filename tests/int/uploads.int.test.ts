// @vitest-environment node
import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { enforceFileSize } from '../../src/payload/validation/uploads'

let payload: Payload
const MB = 1024 * 1024
// 1x1 PNG
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  'base64',
)
const ids: (number | string)[] = []

describe('media uploads', () => {
  beforeAll(async () => {
    payload = await getPayload({ config })
  })
  afterAll(async () => {
    for (const id of ids) await payload.delete({ collection: 'media', id })
    await payload?.destroy()
  })

  it('accepts a small PNG with alt', async () => {
    const doc = await payload.create({
      collection: 'media',
      data: { alt: 'Test' },
      file: { data: PNG, mimetype: 'image/png', name: 'tiny-test.png', size: PNG.length },
    })
    ids.push(doc.id)
    expect(doc.mimeType).toBe('image/png')
  })

  it('requires alt for images', async () => {
    await expect(
      payload.create({
        collection: 'media',
        data: {},
        file: { data: PNG, mimetype: 'image/png', name: 'noalt.png', size: PNG.length },
      }),
    ).rejects.toThrow()
  })

  it('rejects SVG', async () => {
    const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>')
    await expect(
      payload.create({
        collection: 'media',
        data: { alt: 'x' },
        file: { data: svg, mimetype: 'image/svg+xml', name: 'x.svg', size: svg.length },
      }),
    ).rejects.toThrow()
  })

  // Hook tested directly with fake metadata (client-upload shape): a 16 MB file is impractical here.
  it('size hook rejects over-cap metadata', () => {
    const run = (data: Record<string, unknown>) =>
      enforceFileSize({ data, req: {} } as never)
    expect(() => run({ mimeType: 'image/jpeg', filesize: 16 * MB })).toThrow()
    expect(run({ mimeType: 'image/jpeg', filesize: 2 * MB })).toBeTruthy()
  })
})
