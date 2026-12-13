import type { ReactNode } from 'react'
import type { Event } from '@/payload-types'

export type ProgramItem = NonNullable<Event['program']>[number]

/** Time, title, description and location of one program item; shared by the plain and interactive lists. */
export function ProgramItemBody({ item, badge }: { item: ProgramItem; badge?: ReactNode }) {
  return (
    <>
      <span className="min-w-[64px] font-heading text-[17px] font-black text-coral-deep">{item.time ?? ''}</span>
      <div className="min-w-0 flex-1 basis-[240px] [overflow-wrap:anywhere]">
        <div className="font-heading text-[17px] font-bold text-navy">
          {item.title}
          {badge}
        </div>
        {item.description && <div className="mt-1 font-body text-[15px] leading-snug text-[#556578]">{item.description}</div>}
        {item.location && <div className="mt-1 font-body text-[14px] text-blue-deep">
            <span aria-hidden="true">📍 </span>
            {item.location}
          </div>}
      </div>
    </>
  )
}
