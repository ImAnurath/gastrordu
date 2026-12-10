export const URL_MESSAGE = 'Adres https:// ile başlamalıdır.'
export const REQUIRED_MESSAGE = 'Bu alan zorunludur.'

/** True only for absolute http(s) URLs (plus mailto:/tel: when asked). */
export const isSafeUrl = (
  value: unknown,
  opts: { allowMailTel?: boolean; allowRelative?: boolean } = {},
): boolean => {
  if (typeof value !== 'string') return false
  // Reject leading/trailing whitespace outright: browsers strip it, URL() hides it.
  if (value !== value.trim()) return false
  // Site-relative paths ("/etkinlikler#program"); never "//host" (protocol-relative) or backslashes.
  if (opts.allowRelative && value.startsWith('/')) return !value.startsWith('//') && !/[\\\s\u0000-\u001f]/.test(value)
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

type ValidatorOptions = { required?: boolean; siblingData?: unknown }

/**
 * Payload text validator replacing the default one: honors the field's `required`
 * (or `requiredWhen` for conditionally required fields), then checks the URL.
 */
export const validateUrl =
  (opts: { allowMailTel?: boolean; allowRelative?: boolean; requiredWhen?: (sibling: unknown) => boolean } = {}) =>
  (value: string | string[] | null | undefined, options?: ValidatorOptions): true | string => {
    const isRequired = opts.requiredWhen ? opts.requiredWhen(options?.siblingData) : options?.required
    if (!value || Array.isArray(value)) return isRequired ? REQUIRED_MESSAGE : true
    return isSafeUrl(value, opts) ? true : URL_MESSAGE
  }
