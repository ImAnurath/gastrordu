import { ValidationError, type CollectionBeforeOperationHook } from 'payload'
import { effectiveMimeType, uploadTypeMessage } from '../validation/uploads'

// Payload's own English "Invalid MIME type" check runs in generateFileData,
// BEFORE collection beforeValidate hooks, so this must be a beforeOperation hook
// to get the Turkish message out first.
export const checkUploadType =
  (allowed: readonly string[]): CollectionBeforeOperationHook =>
  (args) => {
    if (args.operation !== 'create' && args.operation !== 'update') return args.args
    const opArgs = args.args as {
      data?: { mimeType?: string; filename?: string }
      req: Parameters<CollectionBeforeOperationHook>[0]['req']
    }
    const req = opArgs.req
    const mimeType = effectiveMimeType(
      req.file?.mimetype || opArgs.data?.mimeType,
      req.file?.name || opArgs.data?.filename,
    )
    if (!mimeType) return args.args
    const result = uploadTypeMessage(mimeType, allowed)
    if (result !== true) throw new ValidationError({ errors: [{ label: 'Dosya', message: result, path: 'file' }], req }, req.t)
    return args.args
  }
