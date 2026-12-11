import type { Payload } from 'payload'
import { NOTE_SEPARATOR, REPORT_LIMITS, type ReportInput } from '@/lib/error-reports'

/** At most this many new report rows per rolling hour; past it, only known rows change. */
export const NEW_REPORTS_PER_HOUR = 200
const HOUR_MS = 60 * 60 * 1000
/**
 * Chrome sends a second document GET for one visit to a crashing page, so one visit
 * reached `onRequestError` twice. Repeats this close together count once.
 */
export const REPEAT_WINDOW_MS = 10 * 1000

/** A resolved error that comes back must surface again. */
const reopen = (row: { status?: string | null }) => (row.status === 'cozuldu' ? { status: 'yeni' as const } : {})

/** `dropped`: the hourly cap held back a new row. `failed`: the database could not be reached. */
export type RecordResult = 'created' | 'updated' | 'noted' | 'dropped' | 'failed'

/**
 * Server-only upsert of a visitor error report, keyed on `digest + path` (unique by
 * this function, not by a DB constraint). A repeat bumps `count`; a repeat carrying a
 * note only attaches the note. Writes bypass access (create is closed to everyone).
 * Never throws: reporting must not turn one failure into two.
 */
export async function recordErrorReport(
  payload: Payload,
  input: ReportInput,
  now: Date = new Date(),
): Promise<RecordResult> {
  try {
    const {
      docs: [row],
    } = await payload.find({
      collection: 'error-reports',
      where: { and: [{ digest: { equals: input.digest } }, { path: { equals: input.path } }] },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })

    if (row) {
      if (input.note) {
        // Keep the newest text: a full budget must not silently swallow later notes.
        const note = (row.note ? `${row.note}${NOTE_SEPARATOR}${input.note}` : input.note).slice(-REPORT_LIMITS.note)
        await payload.update({ collection: 'error-reports', id: row.id, data: { note, ...reopen(row) }, depth: 0, overrideAccess: true })
        return 'noted'
      }
      const lastSeen = row.lastSeen ? Date.parse(row.lastSeen) : NaN
      if (now.getTime() - lastSeen < REPEAT_WINDOW_MS) return 'updated'
      await payload.update({
        collection: 'error-reports',
        id: row.id,
        data: { count: (row.count ?? 1) + 1, lastSeen: now.toISOString(), ...reopen(row) },
        depth: 0,
        overrideAccess: true,
      })
      return 'updated'
    }

    const { totalDocs } = await payload.count({
      collection: 'error-reports',
      where: { createdAt: { greater_than: new Date(now.getTime() - HOUR_MS).toISOString() } },
      overrideAccess: true,
    })
    if (totalDocs >= NEW_REPORTS_PER_HOUR) return 'dropped'

    await payload.create({
      collection: 'error-reports',
      data: {
        ...input,
        count: 1,
        firstSeen: now.toISOString(),
        lastSeen: now.toISOString(),
        status: 'yeni',
      },
      depth: 0,
      overrideAccess: true,
    })
    return 'created'
  } catch (err) {
    console.error('[hata-bildirimi] Hata bildirimi kaydedilemedi:', err)
    return 'failed'
  }
}
