import { describe, expect, it, vi } from 'vitest'
import { newErrorReports, pendingDrafts, recentChanges, upcomingEvents } from '../queries'

const NOW = new Date('2027-03-10T12:00:00.000Z')
const user = { id: 1, role: 'editor' } as never

describe('dashboard queries', () => {
  it('upcomingEvents asks for published events ending today or later, soonest first, max 3, as the user', async () => {
    const find = vi.fn().mockResolvedValue({ docs: [{ id: 1, title: 'A', startDate: 's', endDate: 'e', extra: 1 }] })
    const res = await upcomingEvents({ find } as never, NOW, user)
    expect(res).toEqual([{ id: 1, title: 'A', startDate: 's', endDate: 'e' }])
    const arg = find.mock.calls[0][0]
    expect(arg).toMatchObject({ collection: 'events', sort: 'startDate', limit: 3, depth: 0, overrideAccess: false, user })
    expect(JSON.stringify(arg.where)).toContain('published')
    expect(JSON.stringify(arg.where)).toContain('greater_than_equal')
  })

  it('pendingDrafts only asks for latest draft versions and caps at 5', async () => {
    const mk = (n: number) => ({ parent: n, updatedAt: `2027-01-0${n}T00:00:00Z`, version: { title: `T${n}`, _status: 'draft' } })
    const findVersions = vi.fn().mockImplementation(async ({ collection }: { collection: string }) => ({
      docs: collection === 'events' ? [mk(1), mk(2), mk(3), mk(4)] : collection === 'news' ? [mk(5), mk(6)] : [],
    }))
    const res = await pendingDrafts({ findVersions, find: vi.fn() } as never, user)
    expect(res).toHaveLength(5)
    expect(res[0].updatedAt >= res[1].updatedAt).toBe(true)
    expect(JSON.stringify(findVersions.mock.calls[0][0].where)).toContain('latest')
    expect(findVersions.mock.calls[0][0]).toMatchObject({ depth: 0, overrideAccess: false, user })
  })

  it('recentChanges skips the users lookup when nobody is named', async () => {
    const findVersions = vi.fn().mockResolvedValue({ docs: [] })
    const find = vi.fn()
    expect(await recentChanges({ findVersions, find } as never, user)).toEqual([])
    expect(find).not.toHaveBeenCalled()
  })

  it('newErrorReports reports the total and the latest rows', async () => {
    const find = vi.fn().mockResolvedValue({ totalDocs: 7, docs: [{ id: 1, path: '/a', count: 2, lastSeen: 'x', message: 'no' }] })
    expect(await newErrorReports({ find } as never, user)).toEqual({
      count: 7,
      latest: [{ id: 1, path: '/a', count: 2, lastSeen: 'x' }],
    })
    expect(find.mock.calls[0][0]).toMatchObject({ collection: 'error-reports', limit: 3, sort: '-lastSeen', depth: 0 })
  })
})
