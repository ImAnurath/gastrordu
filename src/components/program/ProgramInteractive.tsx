'use client'

import { useState } from 'react'
import { getNowNext, groupProgramByDay } from '@/lib/events'
import { buildIcs, programToIcsEvents } from '@/lib/ics'
import { docPath } from '@/lib/preview'
import { useStarred } from '@/lib/programim'
import { useNowMinute } from '@/lib/use-now'
import { NowNextBar } from './NowNextBar'
import { ProgramItemBody, type ProgramItem } from './ProgramItemBody'

export type ProgramEvent = { slug: string; title: string; venue?: string | null }

const chip = (active: boolean) =>
  `cursor-pointer rounded-full px-[18px] py-[9px] font-heading text-[13px] font-bold tracking-[0.04em] transition ${
    active ? 'border border-coral-deep bg-coral-deep text-[#F7F4EA]' : 'border border-[#DED6C0] bg-[#FCFBF6] text-navy hover:border-coral'
  }`

function downloadIcs(filename: string, ics: string) {
  const href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = href
  a.download = filename
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(href), 0)
}

/**
 * The program list with "Şimdi / Sırada", stars ("Programım"), the "Sadece programım"
 * filter and calendar export. Server HTML is the plain list plus the whole-program
 * calendar link; clock- and storage-dependent parts appear after hydration.
 */
export function ProgramInteractive({ program, event }: { program: ProgramItem[]; event: ProgramEvent }) {
  const nowItem = getNowNext(program, useNowMinute())?.now ?? null
  const { starred, toggle, available } = useStarred(event.slug)
  const [onlyMine, setOnlyMine] = useState(false)

  // Stale ids (items since removed from the program) are ignored.
  const isStarred = (item: ProgramItem) => !!item.id && starred.has(item.id)
  const mine = program.filter(isStarred)
  const showMine = available && mine.length > 0
  const filtering = showMine && onlyMine
  const days = groupProgramByDay(filtering ? mine : program)

  const addToCalendar = () => {
    const url = `${window.location.origin}${docPath('events', event.slug)}`
    // Built from the whole program so each item still ends when the next program item starts.
    const all = programToIcsEvents(program, { eventSlug: event.slug, venue: event.venue, url })
    const chosen = all.filter((_, i) => isStarred(program[i]))
    downloadIcs(`${event.slug}-programim.ics`, buildIcs(chosen, { name: `${event.title} · Programım` }))
  }

  return (
    <>
      <NowNextBar program={program} />
      <div className="mb-[26px] flex flex-wrap items-center gap-[10px]">
        {showMine && (
          <>
            <button type="button" aria-pressed={filtering} onClick={() => setOnlyMine((v) => !v)} className={chip(filtering)}>
              Sadece programım ({mine.length})
            </button>
            <button type="button" onClick={addToCalendar} className={chip(false)}>
              Takvime ekle
            </button>
          </>
        )}
        <a href={`${docPath('events', event.slug)}/takvim.ics`} className={`${chip(false)} no-underline`}>
          Tüm programı takvime ekle
        </a>
      </div>
      <div className="flex flex-col gap-[38px]">
        {days.map((day) => (
          <div key={day.date}>
            <h3 className="mb-[18px] mt-0 font-heading text-[clamp(20px,2.4vw,26px)] font-extrabold text-navy">{day.label}</h3>
            <ul className="m-0 flex list-none flex-col gap-[12px] p-0">
              {day.items.map((item, i) => {
                const id = item.id
                const isNow = item === nowItem
                const on = isStarred(item)
                return (
                  <li
                    key={id ?? i}
                    className={`relative flex flex-wrap gap-x-[22px] gap-y-1 rounded-2xl border border-[#E4DDC9] bg-[#FCFBF6] px-6 py-[18px] ${
                      id ? 'pr-[68px]' : ''
                    } ${isNow ? 'outline outline-2 outline-coral' : ''}`}
                  >
                    <ProgramItemBody
                      item={item}
                      badge={
                        isNow && (
                          <span className="ml-[10px] inline-block rounded-full bg-coral-deep px-[10px] py-[2px] align-middle font-heading text-[12px] font-bold uppercase tracking-[0.06em] text-[#F7F4EA]">
                            Şimdi
                          </span>
                        )
                      }
                    />
                    {available && id && (
                      <button
                        type="button"
                        aria-pressed={on}
                        aria-label={on ? 'Programımdan çıkar' : 'Programıma ekle'}
                        title={on ? 'Programımdan çıkar' : 'Programıma ekle'}
                        onClick={() => toggle(id)}
                        className="absolute right-[14px] top-[12px] flex h-[44px] w-[44px] cursor-pointer items-center justify-center rounded-full border-none bg-transparent text-[24px] leading-none text-coral hover:bg-[#F4EBDD]"
                      >
                        <span aria-hidden="true">{on ? '★' : '☆'}</span>
                      </button>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </div>
    </>
  )
}
