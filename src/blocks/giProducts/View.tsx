import type { GiProduct } from '@/payload-types'
import { GI_GROUPS } from '@/lib/gi'

const BADGE: Record<GiProduct['type'], string> = {
  'Menşe Adı': 'bg-navy text-cream',
  'Mahreç İşareti': 'bg-coral-deep text-[#F7F4EA]',
}

export function GiProductsView({
  title,
  intro,
  products,
}: {
  title?: string | null
  intro?: string | null
  products: GiProduct[]
}) {
  if (products.length === 0) return null

  return (
    <div className="mx-auto max-w-[1440px] px-7 pt-[clamp(56px,7vw,90px)]">
      {title && (
        <h2 className="mb-4 mt-0 font-heading text-[clamp(30px,4vw,46px)] font-extrabold leading-[1.05] text-navy">{title}</h2>
      )}
      {intro && <p className="mb-[38px] mt-0 max-w-[760px] font-body text-[15.5px] leading-relaxed text-[#556578]">{intro}</p>}

      {GI_GROUPS.map((group) => {
        const items = products.filter((p) => p.group === group)
        if (items.length === 0) return null
        return (
          <div key={group} className="mb-[38px]">
            <h3 className="mb-[18px] mt-0 font-heading text-[clamp(22px,2.6vw,28px)] font-extrabold text-navy">{group}</h3>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(min(250px,100%),1fr))] gap-[14px]">
              {items.map((p) => (
                <div key={p.id} className="flex flex-col gap-[9px] rounded-2xl border border-[#E4DDC9] bg-[#FCFBF6] px-5 py-[18px]">
                  <div className="font-heading text-[16px] font-bold leading-tight text-navy">{p.name}</div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-[10px] py-1 font-heading text-[11px] font-bold tracking-[0.04em] ${BADGE[p.type]}`}>
                      {p.type}
                    </span>
                    {p.status === 'Tescilli' ? (
                      p.tescilNo != null && (
                        <span className="font-heading text-[12.5px] font-semibold text-[#556578]">Tescil No: {p.tescilNo}</span>
                      )
                    ) : (
                      <span className="rounded-full bg-[#E4DDC9] px-[10px] py-1 font-heading text-[11px] font-bold tracking-[0.04em] text-[#6B5F3E]">
                        Başvuru aşamasında
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}
