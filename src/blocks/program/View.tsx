import type { Event } from '@/payload-types'
import { groupProgramByDay } from '@/lib/events'
import { ProgramInteractive, type ProgramEvent } from '@/components/program/ProgramInteractive'
import { ProgramItemBody } from '@/components/program/ProgramItemBody'

type ProgramItems = NonNullable<Event['program']>

/**
 * With `event` the list is interactive (Şimdi / Sırada, Programım, calendar export);
 * without it, a plain server-rendered list.
 */
export function ProgramView({
  title,
  program,
  event,
}: {
  title?: string | null
  program?: ProgramItems | null
  event?: ProgramEvent
}) {
  if (!program?.length) return null

  return (
    <div className="mx-auto max-w-[1440px] px-7 py-[clamp(56px,7vw,96px)]">
      {title && (
        <h2 className="mb-[34px] mt-0 font-heading text-[clamp(30px,4vw,46px)] font-extrabold leading-[1.05] text-navy">{title}</h2>
      )}
      {event ? <ProgramInteractive program={program} event={event} /> : <PlainProgram program={program} />}
    </div>
  )
}

function PlainProgram({ program }: { program: ProgramItems }) {
  return (
    <div className="flex flex-col gap-[38px]">
      {groupProgramByDay(program).map((day) => (
        <div key={day.date}>
          <h3 className="mb-[18px] mt-0 font-heading text-[clamp(20px,2.4vw,26px)] font-extrabold text-navy">{day.label}</h3>
          <ul className="m-0 flex list-none flex-col gap-[12px] p-0">
            {day.items.map((item, i) => (
              <li
                key={item.id ?? i}
                className="flex flex-wrap gap-x-[22px] gap-y-1 rounded-2xl border border-[#E4DDC9] bg-[#FCFBF6] px-6 py-[18px]"
              >
                <ProgramItemBody item={item} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}
