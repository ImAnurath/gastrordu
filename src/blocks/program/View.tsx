import type { Event } from '@/payload-types'
import { groupProgramByDay } from '@/lib/events'

type ProgramItems = NonNullable<Event['program']>

export function ProgramView({ title, program }: { title?: string | null; program?: ProgramItems | null }) {
  if (!program?.length) return null
  const days = groupProgramByDay(program)

  return (
    <div className="mx-auto max-w-[1440px] px-7 py-[clamp(56px,7vw,96px)]">
      {title && (
        <h2 className="mb-[34px] mt-0 font-heading text-[clamp(30px,4vw,46px)] font-extrabold leading-[1.05] text-navy">{title}</h2>
      )}
      <div className="flex flex-col gap-[38px]">
        {days.map((day) => (
          <div key={day.date}>
            <h3 className="mb-[18px] mt-0 font-heading text-[clamp(20px,2.4vw,26px)] font-extrabold text-navy">{day.label}</h3>
            <ul className="m-0 flex list-none flex-col gap-[12px] p-0">
              {day.items.map((item, i) => (
                <li
                  key={item.id ?? i}
                  className="flex flex-wrap gap-x-[22px] gap-y-1 rounded-2xl border border-[#E4DDC9] bg-[#FCFBF6] px-6 py-[18px]"
                >
                  <span className="min-w-[64px] font-heading text-[17px] font-black text-coral-deep">{item.time ?? ''}</span>
                  <div className="flex-1 basis-[240px]">
                    <div className="font-heading text-[17px] font-bold text-navy">{item.title}</div>
                    {item.description && <div className="mt-1 font-body text-[15px] leading-snug text-[#5A6B7E]">{item.description}</div>}
                    {item.location && <div className="mt-1 font-body text-[14px] text-blue-deep">
                        <span aria-hidden="true">📍 </span>
                        {item.location}
                      </div>}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}
