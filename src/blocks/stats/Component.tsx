import type { BlockOf } from '../types'

export function StatsBlockComponent({ block }: { block: BlockOf<'stats'> }) {
  const items = block.items ?? []
  if (items.length === 0) return null
  return (
    <div className="border-y border-[#DED6C0] bg-[#ECE6D6]">
      <div className="mx-auto flex max-w-[1440px] flex-wrap justify-center gap-x-[56px] gap-y-6 px-7 py-[clamp(40px,5vw,60px)]">
        {items.map((s, i) => (
          <div key={s.id ?? i} className="text-center">
            <div className="font-heading text-[clamp(40px,5vw,56px)] font-black leading-none text-blue-deep">{s.value}</div>
            <div className="mt-[9px] font-heading text-[13px] font-semibold uppercase tracking-[0.06em] text-[#5A6B7E]">{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
