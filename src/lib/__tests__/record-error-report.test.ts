import { describe, expect, it, vi } from 'vitest'
import type { Payload } from 'payload'
import { REPORT_LIMITS } from '../error-reports'
import { recordErrorReport } from '../record-error-report'

const fake = (row: Record<string, unknown>) => {
  const update = vi.fn().mockResolvedValue({})
  const payload = {
    find: vi.fn().mockResolvedValue({ docs: [row] }),
    update,
  } as unknown as Payload
  return { payload, update }
}
const input = { digest: 'd1', path: '/a', kind: 'server' as const }

describe('recordErrorReport reopening', () => {
  it('a repeat of a resolved error goes back to "yeni"', async () => {
    const { payload, update } = fake({ id: 1, status: 'cozuldu', count: 3 })
    expect(await recordErrorReport(payload, input)).toBe('updated')
    expect(update.mock.calls[0][0].data).toMatchObject({ count: 4, status: 'yeni' })
  })

  it('a repeat of an error under review keeps its status', async () => {
    const { payload, update } = fake({ id: 1, status: 'inceleniyor', count: 1 })
    await recordErrorReport(payload, input)
    expect(update.mock.calls[0][0].data).not.toHaveProperty('status')
  })

  it('a new note on a resolved error reopens it', async () => {
    const { payload, update } = fake({ id: 1, status: 'cozuldu', count: 1 })
    expect(await recordErrorReport(payload, { ...input, note: 'Yine oldu' })).toBe('noted')
    expect(update.mock.calls[0][0].data).toMatchObject({ note: 'Yine oldu', status: 'yeni' })
  })
})

describe('recordErrorReport repeats and notes', () => {
  const now = new Date('2026-12-11T12:00:00Z')
  const secondsAgo = (s: number) => new Date(now.getTime() - s * 1000).toISOString()

  it('ignores a repeat of the same digest + path within 10 seconds (one visit, two GETs)', async () => {
    const { payload, update } = fake({ id: 1, status: 'yeni', count: 1, lastSeen: secondsAgo(3) })
    expect(await recordErrorReport(payload, input, now)).toBe('updated')
    expect(update).not.toHaveBeenCalled()
  })

  it('counts a repeat after 10 seconds', async () => {
    const { payload, update } = fake({ id: 1, status: 'yeni', count: 1, lastSeen: secondsAgo(11) })
    await recordErrorReport(payload, input, now)
    expect(update.mock.calls[0][0].data).toMatchObject({ count: 2 })
  })

  it('still attaches a note sent right after the auto-report', async () => {
    const { payload, update } = fake({ id: 1, status: 'yeni', count: 1, lastSeen: secondsAgo(1) })
    expect(await recordErrorReport(payload, { ...input, note: 'Sayfa açılmadı' }, now)).toBe('noted')
    expect(update.mock.calls[0][0].data).toMatchObject({ note: 'Sayfa açılmadı' })
  })

  it('keeps the newest note when the note budget is full', async () => {
    const { payload, update } = fake({ id: 1, status: 'yeni', count: 1, note: 'x'.repeat(REPORT_LIMITS.note) })
    await recordErrorReport(payload, { ...input, note: 'Gerçek not' }, now)
    const note = update.mock.calls[0][0].data.note as string
    expect(note.length).toBeLessThanOrEqual(REPORT_LIMITS.note)
    expect(note.endsWith('Gerçek not')).toBe(true)
  })
})
