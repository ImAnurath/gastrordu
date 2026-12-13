import type { Announcement } from '@/payload-types'
import { deadlineDayTR } from '@/lib/format'
import { resolveLinkHref } from '@/payload/fields/link'

/** How long an ended announcement keeps showing its "ended" state. */
export const ENDED_VISIBLE_MS = 30 * 24 * 60 * 60 * 1000

/**
 * "Active" = no (readable) deadline, deadline in the future, or ended less than 30
 * days ago. Compared as instants, so the Europe/Istanbul offset is already baked in.
 */
export const isAnnouncementActive = (a: Pick<Announcement, 'deadline'>, now: Date = new Date()): boolean => {
  if (!a.deadline) return true
  const t = new Date(a.deadline).getTime()
  if (Number.isNaN(t)) return true
  return now.getTime() - t < ENDED_VISIBLE_MS
}

export type AnnouncementView = {
  id: string
  title: string
  endedTitle: string
  deadline: string | null
  deadlineLabel: string
  /** Filled from the deadline when the editor typed no label; '' otherwise. */
  autoLabel: string
  href: string | null
  linkLabel: string | null
}

export const toAnnouncementView = (a: Announcement, now: Date = new Date()): AnnouncementView => {
  const href = resolveLinkHref(a.link)
  const deadlineLabel = a.deadlineLabel?.trim() ?? ''
  return {
    id: String(a.id),
    title: a.title,
    endedTitle: a.endedTitle || a.title,
    deadline: a.deadline ?? null,
    deadlineLabel,
    // Day form only: the HTML can be an hour old, so no today/tomorrow here.
    autoLabel: !deadlineLabel && a.deadline ? deadlineDayTR(a.deadline, now) : '',
    href,
    linkLabel: href ? a.link?.label || 'Detaylar' : null,
  }
}
