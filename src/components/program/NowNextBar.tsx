'use client'

import { getNowNext } from '@/lib/events'
import { useNowMinute } from '@/lib/use-now'
import type { ProgramItem } from './ProgramItemBody'

/** "Şimdi / Sırada" strip. Renders nothing on the server (clock 0) and outside the event days. */
export function NowNextBar({ program }: { program: ProgramItem[] }) {
  const nowNext = getNowNext(program, useNowMinute())
  if (!nowNext || (!nowNext.now && !nowNext.next)) return null
  const { now, next } = nowNext

  return (
    <div
      role="status"
      className="mb-[26px] flex min-w-0 flex-wrap [overflow-wrap:anywhere] gap-x-[28px] gap-y-2 rounded-2xl bg-navy px-6 py-4 font-heading text-[16px] font-bold text-[#F7F4EA]"
    >
      {now && (
        <p className="m-0 min-w-0">
          <span className="text-coral">Şimdi:</span> {now.title}
          {now.location ? ` · ${now.location}` : ''}
        </p>
      )}
      {next && (
        <p className="m-0 min-w-0">
          <span className="text-blue">Sırada:</span> {next.time} {next.title}
        </p>
      )}
    </div>
  )
}
