// @vitest-environment node
import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { newErrorReports, pendingDrafts, recentChanges, upcomingEvents } from '@/payload/components/dashboard/queries'

let payload: Payload
const PW = 'Gastro2026Ordu'
const NOW = new Date('2027-03-10T12:00:00.000Z')
const day = (n: number) => new Date(NOW.getTime() + n * 86400e3).toISOString()
const ev = (title: string, start: number, end: number, extra: Record<string, unknown> = {}) =>
  payload.create({
    collection: 'events',
    data: { title, startDate: day(start), endDate: day(end), ...extra } as never,
    draft: extra._status !== 'published',
  })

const clean = async () => {
  for (const collection of ['events', 'news', 'pages', 'announcements'] as const) {
    await payload.delete({ collection, where: { id: { exists: true } } })
  }
  await payload.delete({ collection: 'error-reports', where: { id: { exists: true } } })
  await payload.delete({
    collection: 'users',
    where: { id: { exists: true } },
    context: { allowLastSuperAdminDelete: true },
  })
}

describe('dashboard queries', () => {
  beforeAll(async () => {
    payload = await getPayload({ config })
  })
  beforeEach(clean)
  afterAll(async () => {
    await clean()
    await payload?.destroy()
  })

  it('lists a never-published draft and a published doc with newer draft changes, not a clean published doc', async () => {
    await ev('A', 1, 2) // draft only
    const b = await ev('B', 1, 2, { _status: 'published' })
    await payload.update({ collection: 'events', id: b.id, data: { title: 'B2' }, draft: true })
    await ev('C', 1, 2, { _status: 'published' })
    expect((await pendingDrafts(payload)).map((d) => d.title).sort()).toEqual(['A', 'B2'])
  })

  it('does not list a doc whose draft was published afterwards, and caps at 5 newest first', async () => {
    const x = await ev('X', 1, 2)
    await payload.update({ collection: 'events', id: x.id, data: { _status: 'published' } })
    for (let i = 0; i < 6; i++) await ev(`D${i}`, 1, 2)
    const drafts = await pendingDrafts(payload)
    expect(drafts).toHaveLength(5)
    expect(drafts.map((d) => d.title)).not.toContain('X')
    expect(drafts[0]).toMatchObject({ collection: 'events', title: 'D5' })
    expect(typeof drafts[0].id).toBe('number')
  })

  it('names who last edited a draft, read as an editor', async () => {
    // The first user of an empty install always becomes a super admin.
    await payload.create({ collection: 'users', data: { email: 'ilk@example.com', password: PW, name: 'İlk', role: 'super-admin' } })
    const ayse = await payload.create({
      collection: 'users',
      data: { email: 'ayse@example.com', password: PW, name: 'Ayşe', role: 'editor' },
    })
    const reader = await payload.create({
      collection: 'users',
      data: { email: 'can@example.com', password: PW, name: 'Can', role: 'editor' },
    })
    await ev('Sahipsiz', 1, 2)
    await payload.create({
      collection: 'news',
      data: { title: 'Taslak', date: day(0), _status: 'draft' } as never,
      draft: true,
      user: ayse,
    })
    const drafts = await pendingDrafts(payload, { ...reader, collection: 'users' } as never)
    expect(drafts.map((d) => [d.title, d.editor])).toEqual([
      ['Taslak', 'Ayşe'],
      ['Sahipsiz', null],
    ])
  })

  it('lists recent changes newest first with the editor name', async () => {
    const user = await payload.create({
      collection: 'users',
      data: { email: 'ayse@example.com', password: PW, name: 'Ayşe', role: 'editor' },
    })
    await payload.create({ collection: 'news', data: { title: 'Eski', date: day(-1), _status: 'draft' } as never, draft: true })
    await new Promise((r) => setTimeout(r, 20))
    await payload.create({
      collection: 'news',
      data: { title: 'N', date: day(0), _status: 'published' } as never,
      user,
    })
    const changes = await recentChanges(payload)
    expect(changes[0]).toMatchObject({ collection: 'news', title: 'N', editor: 'Ayşe' })
    expect(changes.find((c) => c.title === 'Eski')?.editor).toBeNull()
  })

  it('caps recent changes at 8 across collections', async () => {
    for (let i = 0; i < 10; i++) await ev(`E${i}`, 1, 2)
    expect(await recentChanges(payload)).toHaveLength(8)
  })

  it('lists upcoming published events only, soonest first, max 3', async () => {
    await ev('past', -10, -5, { _status: 'published' })
    await ev('draft', 1, 2)
    await ev('later', 20, 21, { _status: 'published' })
    await ev('ongoing', -1, 3, { _status: 'published' })
    await ev('soon', 2, 3, { _status: 'published' })
    await ev('far', 40, 41, { _status: 'published' })
    const list = await upcomingEvents(payload, NOW)
    expect(list.map((e) => e.title)).toEqual(['ongoing', 'soon', 'later'])
  })

  it('drops an event that ended yesterday in Istanbul while it is still yesterday in UTC', async () => {
    await ev('bitti', -2, 0, { _status: 'published', endDate: '2027-03-10T00:00:00.000Z' })
    await ev('bugün', -2, 0, { _status: 'published', endDate: '2027-03-11T00:00:00.000Z' })
    const at = async (now: string) => (await upcomingEvents(payload, new Date(now))).map((e) => e.title).sort()
    expect(await at('2027-03-10T20:30:00.000Z')).toEqual(['bitti', 'bugün'])
    expect(await at('2027-03-10T22:30:00.000Z')).toEqual(['bugün'])
  })

  it('counts only new error reports and returns the latest 3', async () => {
    const mk = (path: string, status: string, lastSeen: string) =>
      payload.create({
        collection: 'error-reports',
        data: { digest: path, path, kind: 'server', status, count: 2, firstSeen: lastSeen, lastSeen } as never,
        overrideAccess: true,
      })
    await mk('/a', 'yeni', day(-4))
    await mk('/b', 'yeni', day(-3))
    await mk('/c', 'yeni', day(-2))
    await mk('/d', 'yeni', day(-1))
    await mk('/e', 'cozuldu', day(0))
    const res = await newErrorReports(payload)
    expect(res.count).toBe(4)
    expect(res.latest.map((r) => r.path)).toEqual(['/d', '/c', '/b'])
    expect(res.latest[0]).toMatchObject({ count: 2 })
  })
})
