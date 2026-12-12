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

  it('upcomingEvents counts "today" in Istanbul, not UTC', async () => {
    const find = vi.fn().mockResolvedValue({ docs: [] })
    const from = async (now: string) => {
      await upcomingEvents({ find } as never, new Date(now), user)
      return JSON.stringify(find.mock.lastCall![0].where)
    }
    // 22:30Z on 10 March is already 01:30 on 11 March in Ordu: events that ended on the 10th are over.
    expect(await from('2027-03-10T22:30:00.000Z')).toContain('"greater_than_equal":"2027-03-10T21:00:00.000Z"')
    expect(await from('2027-03-10T20:30:00.000Z')).toContain('"greater_than_equal":"2027-03-09T21:00:00.000Z"')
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

  describe.each([
    ['pendingDrafts', pendingDrafts],
    ['recentChanges', recentChanges],
  ])('%s editor names', (_name, query) => {
    it('skips the users lookup when nobody is named', async () => {
      const findVersions = vi.fn().mockResolvedValue({ docs: [{ parent: 1, updatedAt: 'x', version: { title: 'T' } }] })
      const find = vi.fn()
      expect((await query({ findVersions, find } as never, user)).map((d) => d.editor)).toEqual([null, null, null, null])
      expect(find).not.toHaveBeenCalled()
    })

    it('looks all names up at once, falling back to the e-mail, then to null for a deleted user', async () => {
      const row = (n: number, updatedBy: number) => ({
        parent: n,
        updatedAt: `2027-01-0${9 - n}T00:00:00Z`,
        version: { title: `T${n}`, _status: 'draft', updatedBy },
      })
      const findVersions = vi.fn().mockImplementation(async ({ collection }: { collection: string }) => ({
        docs: collection === 'news' ? [row(1, 7), row(2, 8), row(3, 9), row(4, 7)] : [],
      }))
      const find = vi.fn().mockResolvedValue({ docs: [{ id: 7, name: ' Ayşe ', email: 'a@x' }, { id: 8, name: '', email: 'b@x' }] })
      const res = await query({ findVersions, find } as never, user)
      expect(res.map((d) => d.editor)).toEqual(['Ayşe', 'b@x', null, 'Ayşe'])
      expect(res[0]).toEqual({ collection: 'news', id: 1, title: 'T1', updatedAt: '2027-01-08T00:00:00Z', editor: 'Ayşe' })
      expect(find).toHaveBeenCalledTimes(1)
      expect(find.mock.calls[0][0]).toMatchObject({ collection: 'users', where: { id: { in: [7, 8, 9] } }, overrideAccess: false, user })
    })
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
