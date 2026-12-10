import { ValidationError, type CollectionBeforeValidateHook } from 'payload'

export const IMAGE_MIME: readonly string[] = ['image/jpeg', 'image/png', 'image/webp', 'image/avif']
export const VIDEO_MIME: readonly string[] = ['video/mp4', 'video/webm', 'video/quicktime']
export const DOC_MIME: readonly string[] = ['application/pdf']

const MB = 1024 * 1024
export const MAX_BYTES = {
  image: 15 * MB,
  video: 500 * MB,
  document: 25 * MB,
}

const LIMIT_LABEL = { image: '15 MB', video: '500 MB', document: '25 MB' } as const

export const checkFileSize = (mimeType: string, filesize: number): true | string => {
  const kind = IMAGE_MIME.includes(mimeType)
    ? 'image'
    : VIDEO_MIME.includes(mimeType)
      ? 'video'
      : DOC_MIME.includes(mimeType)
        ? 'document'
        : null
  if (!kind) return `Bu dosya türüne izin verilmiyor (${mimeType || 'bilinmeyen'}).`
  if (filesize > MAX_BYTES[kind]) {
    return `Dosya çok büyük. Bu türdeki dosyalar en fazla ${LIMIT_LABEL[kind]} olabilir.`
  }
  return true
}

// Works for client uploads too: the server then only sees metadata
// (`mimeType`, `filesize`) in `data`, not the file itself.
export const enforceFileSize: CollectionBeforeValidateHook = ({ data, req }) => {
  const mimeType = data?.mimeType ?? req.file?.mimetype
  const filesize = data?.filesize ?? req.file?.size
  if (!mimeType || typeof filesize !== 'number') return data
  const result = checkFileSize(mimeType, filesize)
  if (result !== true) {
    throw new ValidationError({
      errors: [{ message: result, path: 'file' }],
      req,
    })
  }
  return data
}
