// @vitest-environment node
import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import sharp from 'sharp'
import zlib from 'zlib'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { mediaSrcSet } from '../../src/lib/media'
import { enforceFileSize } from '../../src/payload/validation/uploads'

let payload: Payload
const MB = 1024 * 1024
// 1x1 PNG
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  'base64',
)
const ids: (number | string)[] = []
const docIds: (number | string)[] = []

// Minimal "stored" (uncompressed) zip so file-type sniffs it as docx/xlsx.
const makeZip = (entries: Record<string, string>) => {
  const locals: Buffer[] = []
  const centrals: Buffer[] = []
  let offset = 0
  for (const [name, content] of Object.entries(entries)) {
    const n = Buffer.from(name)
    const d = Buffer.from(content)
    const crc = zlib.crc32(d)
    const lh = Buffer.alloc(30)
    lh.writeUInt32LE(0x04034b50, 0)
    lh.writeUInt16LE(20, 4)
    lh.writeUInt32LE(crc, 14)
    lh.writeUInt32LE(d.length, 18)
    lh.writeUInt32LE(d.length, 22)
    lh.writeUInt16LE(n.length, 26)
    const ch = Buffer.alloc(46)
    ch.writeUInt32LE(0x02014b50, 0)
    ch.writeUInt16LE(20, 4)
    ch.writeUInt16LE(20, 6)
    ch.writeUInt32LE(crc, 16)
    ch.writeUInt32LE(d.length, 20)
    ch.writeUInt32LE(d.length, 24)
    ch.writeUInt16LE(n.length, 28)
    ch.writeUInt32LE(offset, 42)
    locals.push(lh, n, d)
    centrals.push(ch, n)
    offset += 30 + n.length + d.length
  }
  const cd = Buffer.concat(centrals)
  const end = Buffer.alloc(22)
  end.writeUInt32LE(0x06054b50, 0)
  end.writeUInt16LE(Object.keys(entries).length, 8)
  end.writeUInt16LE(Object.keys(entries).length, 10)
  end.writeUInt32LE(cd.length, 12)
  end.writeUInt32LE(offset, 16)
  return Buffer.concat([...locals, cd, end])
}
const ct = (part: string, type: string) =>
  `<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Override PartName="${part}" ContentType="application/vnd.openxmlformats-officedocument.${type}.main+xml"/></Types>`
const DOCX = makeZip({
  '[Content_Types].xml': ct('/word/document.xml', 'wordprocessingml.document'),
  'word/document.xml': '<w:document/>',
})
const XLSX = makeZip({
  '[Content_Types].xml': ct('/xl/workbook.xml', 'spreadsheetml.sheet'),
  'xl/workbook.xml': '<workbook/>',
})
const fakeReq = { t: (k: string) => k } as never

describe('media uploads', () => {
  beforeAll(async () => {
    payload = await getPayload({ config })
  })
  afterAll(async () => {
    for (const id of ids) await payload.delete({ collection: 'media', id })
    for (const id of docIds) await payload.delete({ collection: 'documents', id })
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

  it('stores a blur placeholder for images, and leaves documents alone', async () => {
    const sharp = (await import('sharp')).default
    const png = await sharp({ create: { width: 64, height: 64, channels: 3, background: '#c85028' } })
      .png()
      .toBuffer()
    const doc = await payload.create({
      collection: 'media',
      data: { alt: 'Blur' },
      file: { data: png, mimetype: 'image/png', name: 'blur-test.png', size: png.length },
    })
    ids.push(doc.id)
    expect((doc as { blurDataURL?: string }).blurDataURL).toMatch(/^data:image\/webp;base64,/)

    const word = await payload.create({
      collection: 'documents',
      data: { title: 'Blur doc' },
      file: {
        data: DOCX,
        mimetype: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        name: 'blur.docx',
        size: DOCX.length,
      },
    })
    docIds.push(word.id)
    expect((word as unknown as { blurDataURL?: string }).blurDataURL).toBeUndefined()
  })

  it('keeps the file, sizes and blur when the focal point is moved', async () => {
    const sharp = (await import('sharp')).default
    const png = await sharp({ create: { width: 900, height: 600, channels: 3, background: '#2850c8' } })
      .png()
      .toBuffer()
    const doc = await payload.create({
      collection: 'media',
      data: { alt: 'Odak' },
      file: { data: png, mimetype: 'image/png', name: 'focal-test.png', size: png.length },
    })
    ids.push(doc.id)
    const moved = await payload.update({ collection: 'media', id: doc.id, data: { focalX: 20, focalY: 80 } })
    expect(moved.focalX).toBe(20)
    expect(moved.focalY).toBe(80)
    expect(moved.url).toBeTruthy()
    expect(moved.filename).toBeTruthy()
    expect(moved.sizes?.card?.url).toBeTruthy()
    expect((moved as { blurDataURL?: string }).blurDataURL).toMatch(/^data:image\/webp;base64,/)
  })

  // Without a WebP of its own, a 1080 px PNG poster of several MB went to phones as it is.
  it.each([1080, 800])('makes a light WebP of a %i px photo at its own size, and deletes cleanly', async (width) => {
    const data = await sharp({ create: { width, height: 600, channels: 3, background: '#c53' } }).png().toBuffer()
    const doc = await payload.create({
      collection: 'media',
      data: { alt: 'Afiş' } as never,
      file: { name: `afis-${width}.png`, data, mimetype: 'image/png', size: data.length },
    })
    expect(doc.sizes?.hero).toMatchObject({ width, height: 600, mimeType: 'image/webp' })
    expect(mediaSrcSet(doc)).not.toContain('.png')
    await payload.delete({ collection: 'media', id: doc.id })
  })

  it('sets a server-side upload ceiling (signed R2 URLs only carry Content-Length when set)', () => {
    expect(payload.config.upload.limits?.fileSize).toBe(500 * MB)
  })

  it('requires alt for images', async () => {
    await expect(
      payload.create({
        collection: 'media',
        data: {},
        file: { data: PNG, mimetype: 'image/png', name: 'noalt.png', size: PNG.length },
      }),
    ).rejects.toMatchObject({
      name: 'ValidationError',
      data: { errors: [{ path: 'alt', message: 'Görseller için alternatif metin zorunludur.' }] },
    })
  })

  it('update with only alt passes (file untouched)', async () => {
    const doc = await payload.create({
      collection: 'media',
      data: { alt: 'a' },
      file: { data: PNG, mimetype: 'image/png', name: 'upd-test.png', size: PNG.length },
    })
    ids.push(doc.id)
    const updated = await payload.update({ collection: 'media', id: doc.id, data: { alt: 'b' } })
    expect(updated.alt).toBe('b')
  })

  it('accepts a docx and an xlsx in documents', async () => {
    const docx = await payload.create({
      collection: 'documents',
      data: { title: 'Word' },
      file: {
        data: DOCX,
        mimetype: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        name: 'test.docx',
        size: DOCX.length,
      },
    })
    docIds.push(docx.id)
    const xlsx = await payload.create({
      collection: 'documents',
      data: { title: 'Excel' },
      file: {
        data: XLSX,
        mimetype: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        name: 'test.xlsx',
        size: XLSX.length,
      },
    })
    docIds.push(xlsx.id)
    expect(docx.mimeType).toContain('wordprocessingml')
    expect(xlsx.mimeType).toContain('spreadsheetml')
  })

  it('rejects HEIC with the Turkish message, not Payload\'s English one', async () => {
    const heic = Buffer.from('not really heic')
    const err = await payload
      .create({
        collection: 'media',
        data: { alt: 'x' },
        file: { data: heic, mimetype: 'image/heic', name: 'x.heic', size: heic.length },
      })
      .then(
        () => null,
        (e: unknown) => e as { name: string; data?: { errors: { message: string }[] }; message: string },
      )
    expect(err).not.toBeNull()
    expect(JSON.stringify(err!.data ?? err!.message)).toMatch(/HEIC/)
    expect(JSON.stringify(err!.data ?? err!.message)).not.toMatch(/Invalid/)
  })

  it('rejects SVG', async () => {
    const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>')
    await expect(
      payload.create({
        collection: 'media',
        data: { alt: 'x' },
        file: { data: svg, mimetype: 'image/svg+xml', name: 'x.svg', size: svg.length },
      }),
    ).rejects.toMatchObject({ name: 'ValidationError', data: { errors: [{ path: 'file' }] } })
  })

  // Hook tested directly with fake metadata (client-upload shape): a 16 MB file is impractical here.
  const run = (data: Record<string, unknown>, operation: 'create' | 'update' = 'create') =>
    enforceFileSize({ data, operation, req: fakeReq } as never)
  const rejection = (fn: () => unknown) => {
    try {
      fn()
    } catch (e) {
      return e as { name: string; data: { errors: { message: string }[] } }
    }
    throw new Error('expected rejection')
  }

  it('size hook rejects over-cap metadata with the Turkish message', () => {
    const e = rejection(() => run({ mimeType: 'image/jpeg', filesize: 16 * MB }))
    expect(e.name).toBe('ValidationError')
    expect(e.data.errors[0].message).toContain('15 MB')
    expect(run({ mimeType: 'image/jpeg', filesize: 2 * MB })).toBeTruthy()
  })

  it('size hook fails closed on create with missing metadata', () => {
    const e = rejection(() => run({ alt: 'x' }))
    expect(e.data.errors[0].message).toContain('Dosya bilgisi eksik')
    expect(rejection(() => run({ mimeType: 'image/jpeg' })).data.errors[0].message).toContain('eksik')
  })

  it('size hook on update: file replacement is capped, partial update passes', () => {
    expect(run({ alt: 'x' }, 'update')).toBeTruthy()
    const e = rejection(() => run({ mimeType: 'application/pdf', filesize: 30 * MB }, 'update'))
    expect(e.data.errors[0].message).toContain('25 MB')
  })
})
