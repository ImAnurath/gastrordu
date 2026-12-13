import { describe, it, expect } from 'vitest'
import type { Announcement } from '@/payload-types'
import { isAnnouncementActive, toAnnouncementView } from '../announcements'

const a = (deadline?: string | null) => ({ id: 1, title: 'T', deadline }) as Announcement
const now = new Date('2026-07-20T12:00:00+03:00')

describe('isAnnouncementActive', () => {
  it('is active before the deadline', () => {
    expect(isAnnouncementActive(a('2026-07-24T23:59:59+03:00'), now)).toBe(true)
  })
  it('stays active for 30 days after the deadline', () => {
    expect(isAnnouncementActive(a('2026-06-25T12:00:00+03:00'), now)).toBe(true)
  })
  it('is inactive once ended more than 30 days ago', () => {
    expect(isAnnouncementActive(a('2026-06-19T12:00:00+03:00'), now)).toBe(false)
  })
  it('without a deadline (or an unreadable one) is active', () => {
    expect(isAnnouncementActive(a(null), now)).toBe(true)
    expect(isAnnouncementActive(a('garbage'), now)).toBe(true)
  })
})

describe('toAnnouncementView', () => {
  it('maps fields, resolves the link and falls back for missing ones', () => {
    const v = toAnnouncementView({
      id: 5,
      title: 'Başvurular açık',
      endedTitle: null,
      deadline: '2026-07-24T20:59:59.000Z',
      deadlineLabel: 'Son gün 24 Temmuz',
      link: { type: 'external', url: 'https://example.com', label: 'Detay' },
    } as Announcement)
    expect(v).toMatchObject({
      id: '5',
      title: 'Başvurular açık',
      endedTitle: 'Başvurular açık',
      href: 'https://example.com',
      linkLabel: 'Detay',
    })
  })
  it('has null href for an unsafe link', () => {
    const v = toAnnouncementView({ id: 1, title: 'x', link: { type: 'external', url: 'javascript:alert(1)' } } as Announcement)
    expect(v.href).toBeNull()
  })
  it('fills autoLabel from the deadline only when the editor typed no label', () => {
    const base = { id: 1, title: 'x', deadline: '2026-07-24T23:59:59+03:00' } as Announcement
    const now = new Date('2026-07-20T12:00:00+03:00')
    expect(toAnnouncementView({ ...base, deadlineLabel: '  ' }, now)).toMatchObject({ deadlineLabel: '', autoLabel: 'Son gün 24 Temmuz' })
    expect(toAnnouncementView({ ...base, deadlineLabel: 'Son başvuru' }, now)).toMatchObject({ deadlineLabel: 'Son başvuru', autoLabel: '' })
    expect(toAnnouncementView({ id: 1, title: 'x' } as Announcement, now)).toMatchObject({ deadlineLabel: '', autoLabel: '' })
  })
})
