/**
 * Visitor error reports (spec §1c): the pure input sanitiser shared by the
 * `/next/hata-bildir` route and `onRequestError`. No IP, name or email is ever kept.
 */

export type ReportKind = 'server' | 'client'

export type ReportInput = {
  digest: string
  path: string
  kind: ReportKind
  message?: string
  userAgent?: string
  note?: string
}

export const REPORT_LIMITS = { path: 300, digest: 100, message: 500, userAgent: 300, note: 1000 } as const

/** Separates notes appended to one report. */
export const NOTE_SEPARATOR = '\n---\n'

const text = (value: unknown, max: number): string | undefined => {
  if (typeof value !== 'string') return undefined
  const trimmed = value.trim()
  return trimmed ? trimmed.slice(0, max) : undefined
}

/**
 * A same-site page path without query or hash, or null. `origin` resolves the path
 * so protocol-relative (`//evil`) and backslash (`/\evil`) forms are rejected too.
 */
const pagePath = (value: unknown, origin: string): string | null => {
  if (typeof value !== 'string' || !value.startsWith('/')) return null
  const path = value.split(/[?#]/, 1)[0]
  try {
    if (new URL(path, origin).origin !== new URL(origin).origin) return null
  } catch {
    return null
  }
  if (path.includes('\\')) return null
  return path.slice(0, REPORT_LIMITS.path)
}

export function sanitizeReport(input: unknown, origin: string): ReportInput | null {
  if (!input || typeof input !== 'object') return null
  const raw = input as Record<string, unknown>
  const digest = text(raw.digest, REPORT_LIMITS.digest)
  const path = pagePath(raw.path, origin)
  if (!digest || !path) return null

  const report: ReportInput = { digest, path, kind: raw.kind === 'server' ? 'server' : 'client' }
  const message = text(raw.message, REPORT_LIMITS.message)
  const userAgent = text(raw.userAgent, REPORT_LIMITS.userAgent)
  const note = text(raw.note, REPORT_LIMITS.note)
  if (message) report.message = message
  if (userAgent) report.userAgent = userAgent
  if (note) report.note = note
  return report
}
