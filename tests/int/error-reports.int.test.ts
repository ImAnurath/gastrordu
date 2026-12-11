// @vitest-environment node
import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { recordErrorReport } from '@/lib/record-error-report'

let payload: Payload
const FORBIDDEN = { name: 'Forbidden' }

const clean = () => payload.delete({ collection: 'error-reports', where: { id: { exists: true } } })

const rows = async () =>
  (await payload.find({ collection: 'error-reports', pagination: false, depth: 0, sort: 'createdAt' })).docs

describe('recordErrorReport', () => {
  beforeAll(async () => {
    payload = await getPayload({ config })
  })
  beforeEach(clean)
  afterAll(async () => {
    await clean()
    await payload?.destroy()
  })

  it('creates, then counts a repeat, then attaches a note without counting', async () => {
    const t1 = new Date('2027-06-01T10:00:00.000Z')
    const t2 = new Date('2027-06-01T10:05:00.000Z')
    const base = { digest: 'd1', path: '/etkinlikler/x', kind: 'server' as const, message: 'boom', userAgent: 'UA' }

    expect(await recordErrorReport(payload, base, t1)).toBe('created')
    let [row] = await rows()
    expect(row).toMatchObject({ ...base, count: 1, status: 'yeni' })
    expect(row.note ?? null).toBeNull()
    expect(new Date(row.firstSeen!).toISOString()).toBe(t1.toISOString())
    expect(new Date(row.lastSeen!).toISOString()).toBe(t1.toISOString())

    expect(await recordErrorReport(payload, base, t2)).toBe('updated')
    ;[row] = await rows()
    expect(row.count).toBe(2)
    expect(new Date(row.firstSeen!).toISOString()).toBe(t1.toISOString())
    expect(new Date(row.lastSeen!).toISOString()).toBe(t2.toISOString())

    expect(await recordErrorReport(payload, { ...base, kind: 'client', note: 'Sayfa açılmadı' })).toBe('noted')
    ;[row] = await rows()
    expect(row).toMatchObject({ note: 'Sayfa açılmadı', count: 2, kind: 'server' })

    expect(await recordErrorReport(payload, { ...base, note: 'Yine oldu' })).toBe('noted')
    expect((await rows())[0]).toMatchObject({ note: 'Sayfa açılmadı\n---\nYine oldu', count: 2 })
    expect(await rows()).toHaveLength(1)
  })

  it('keys on digest + path: the same digest on another path is a new row', async () => {
    expect(await recordErrorReport(payload, { digest: 'd1', path: '/a', kind: 'client' })).toBe('created')
    expect(await recordErrorReport(payload, { digest: 'd1', path: '/b', kind: 'client' })).toBe('created')
    expect(await recordErrorReport(payload, { digest: 'd2', path: '/a', kind: 'client' })).toBe('created')
    expect(await rows()).toHaveLength(3)
  })

  it('caps the appended note at 1000 characters, keeping the newest text', async () => {
    const input = { digest: 'd1', path: '/a', kind: 'client' as const }
    await recordErrorReport(payload, { ...input, note: 'a'.repeat(990) })
    expect(await recordErrorReport(payload, { ...input, note: 'b'.repeat(50) })).toBe('noted')
    const [row] = await rows()
    expect(row.note).toHaveLength(1000)
    expect(row.note).toBe(`${'a'.repeat(945)}\n---\n${'b'.repeat(50)}`)
  })

  it('drops a new row once 200 rows were created in the last hour, but still counts known ones', async () => {
    const now = new Date()
    const recent = new Date(now.getTime() - 30 * 60 * 1000)
    // Bulk insert (one statement) so the test stays fast; createdAt is inside the window.
    await payload.db.drizzle.insert(payload.db.tables.error_reports).values(
      Array.from({ length: 200 }, (_, i) => ({
        digest: `bulk-${i}`,
        path: '/a',
        kind: 'client' as const,
        count: 1,
        firstSeen: recent.toISOString(),
        lastSeen: recent.toISOString(),
        createdAt: recent.toISOString(),
        updatedAt: recent.toISOString(),
      })),
    )

    expect(await recordErrorReport(payload, { digest: 'new', path: '/a', kind: 'client' }, now)).toBe('dropped')
    expect(await recordErrorReport(payload, { digest: 'bulk-0', path: '/a', kind: 'client' }, now)).toBe('updated')
    expect(await recordErrorReport(payload, { digest: 'bulk-1', path: '/a', kind: 'client', note: 'n' }, now)).toBe(
      'noted',
    )
    const { totalDocs } = await payload.count({ collection: 'error-reports' })
    expect(totalDocs).toBe(200)

    // Rows older than an hour no longer count towards the cap.
    const later = new Date(now.getTime() + 61 * 60 * 1000)
    expect(await recordErrorReport(payload, { digest: 'new', path: '/a', kind: 'client' }, later)).toBe('created')
  })

  it('never throws: a database failure is logged and reported as failed', async () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {})
    const broken = { find: () => Promise.reject(new Error('db down')) } as unknown as Payload
    expect(await recordErrorReport(broken, { digest: 'd', path: '/a', kind: 'client' })).toBe('failed')
    expect(err).toHaveBeenCalled()
    err.mockRestore()
  })

  it('anonymous visitors can neither read nor create reports', async () => {
    await recordErrorReport(payload, { digest: 'd1', path: '/a', kind: 'server', message: 'secret' })
    const anon = await payload.find({ collection: 'error-reports', overrideAccess: false, disableErrors: true })
    expect(anon.docs).toHaveLength(0)
    await expect(payload.find({ collection: 'error-reports', overrideAccess: false })).rejects.toMatchObject(FORBIDDEN)
    await expect(
      payload.create({
        collection: 'error-reports',
        data: { digest: 'x', path: '/x', kind: 'client', status: 'yeni' },
        overrideAccess: false,
      }),
    ).rejects.toMatchObject(FORBIDDEN)
    expect(await rows()).toHaveLength(1)
  })
})
