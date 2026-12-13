import sharp from 'sharp'
import type { CollectionBeforeChangeHook } from 'payload'
import { publicFileURL } from '../publicFileURL'

/** 16 px wide, WebP q40: a few hundred bytes, stored inline as a data URL. */
export async function makeBlurDataURL(input: Buffer): Promise<string> {
  const out = await sharp(input).rotate().resize({ width: 16 }).webp({ quality: 40 }).toBuffer()
  return `data:image/webp;base64,${out.toString('base64')}`
}

type StoredFile = { filename: string; prefix?: string | null; _objectKey?: string | null }

/**
 * Bytes of an image that was uploaded straight to R2 (client uploads): fetched from its public URL.
 * The storage plugin keeps each browser upload in a folder of its own, `prefix/_objectKey`.
 */
export async function fetchPublicFile({ filename, prefix, _objectKey }: StoredFile): Promise<Buffer | null> {
  if (!process.env.R2_PUBLIC_URL) return null
  const folder = [prefix, _objectKey].filter(Boolean).join('/')
  const res = await fetch(publicFileURL({ filename, prefix: folder }), { signal: AbortSignal.timeout(5000) })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return Buffer.from(await res.arrayBuffer())
}

export const generateBlur: CollectionBeforeChangeHook = async ({ data, req, operation, originalDoc }) => {
  const mime: string | undefined = req.file?.mimetype ?? data?.mimeType
  if (!mime?.startsWith('image/')) return data
  const filename: string | undefined = data?.filename ?? req.file?.name
  const isNewFile = !!req.file || operation === 'create' || (!!data?.filename && data.filename !== originalDoc?.filename)
  if (!isNewFile) return data
  try {
    const buffer = req.file?.data?.length ? req.file.data : filename ? await fetchPublicFile({ filename, prefix: data?.prefix, _objectKey: data?._objectKey }) : null
    if (buffer) data.blurDataURL = await makeBlurDataURL(buffer)
  } catch (err) {
    req.payload.logger.warn(`[blur] placeholder skipped for ${filename ?? 'file'}: ${(err as Error).message}`)
  }
  return data
}
