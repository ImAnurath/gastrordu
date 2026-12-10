export const URL_MESSAGE = 'Adres https:// ile başlamalıdır.'

/** True only for absolute http(s) URLs (plus mailto:/tel: when asked). */
export const isSafeUrl = (value: unknown, opts: { allowMailTel?: boolean } = {}): boolean => {
  if (typeof value !== 'string') return false
  // Reject leading/trailing whitespace outright: browsers strip it, URL() hides it.
  if (value !== value.trim()) return false
  let protocol: string
  try {
    protocol = new URL(value).protocol
  } catch {
    return false
  }
  const allowed = opts.allowMailTel
    ? ['http:', 'https:', 'mailto:', 'tel:']
    : ['http:', 'https:']
  return allowed.includes(protocol)
}

/** Payload text validator: empty is fine, otherwise must be a safe URL. */
export const validateUrl =
  (opts: { allowMailTel?: boolean } = {}) =>
  (value: string | string[] | null | undefined): true | string => {
    if (!value || Array.isArray(value)) return true
    return isSafeUrl(value, opts) ? true : URL_MESSAGE
  }
