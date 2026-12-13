/**
 * Public R2 address of a stored file. File names keep the spaces, commas, `#` and Turkish
 * letters editors use, so the name and every part of the prefix are encoded.
 */
export const publicFileURL = ({ filename, prefix }: { filename: string; prefix?: string }): string =>
  [process.env.R2_PUBLIC_URL, ...[...(prefix ? prefix.split('/') : []), filename].map(encodeURIComponent)].join('/')
