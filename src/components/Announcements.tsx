'use client'

import Link from 'next/link'
import { deadlineLabelTR } from '@/lib/format'
import type { AnnouncementView } from '@/lib/announcements'
import { useNowMinute } from '@/lib/use-now'

export type { AnnouncementView }

/**
 * Announcement band. Items arrive already resolved (href/labels); the band flips an
 * item to its `endedTitle` state when `deadline` passes, re-checking every minute.
 */
export function Announcements({ items }: { items: AnnouncementView[] }) {
  const now = useNowMinute()
  if (items.length === 0) return null

  return (
    <section aria-label="Duyurular" className="border-y border-[#DED6C0] bg-navy">
      <div className="mx-auto flex max-w-[1440px] flex-wrap gap-x-12 gap-y-4 px-7 py-[22px]">
        <div className="flex items-center font-heading text-[13px] font-bold tracking-[0.24em] text-blue">DUYURULAR</div>
        {items.map((a) => {
          const label = a.deadlineLabel || (now > 0 && a.deadline ? deadlineLabelTR(a.deadline, new Date(now)) : a.autoLabel)
          const ended = !!a.deadline && now > 0 && now > new Date(a.deadline).getTime()
          return (
            <div key={a.id} className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="font-heading text-[15px] font-bold text-cream" suppressHydrationWarning>
                {ended ? a.endedTitle : a.title}
              </span>
              {(ended || label) && (
                <span
                  className={`rounded-full px-[11px] py-[5px] font-heading text-[12px] font-bold tracking-[0.04em] ${
                    ended ? 'bg-[#3C4A5C] text-[#B8C2D4]' : 'bg-coral-deep text-[#F7F4EA]'
                  }`}
                  suppressHydrationWarning
                >
                  {ended ? 'Başvurular sona erdi' : label}
                </span>
              )}
              {a.href && a.linkLabel && (
                <Link href={a.href} className="border-b border-blue pb-[2px] font-heading text-[13.5px] font-bold text-blue no-underline">
                  {a.linkLabel} →
                </Link>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}
