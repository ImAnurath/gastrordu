import { describe, expect, it, vi } from 'vitest'
import type { Payload } from 'payload'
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
