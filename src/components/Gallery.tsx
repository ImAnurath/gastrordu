'use client'

import { useState } from 'react'
import { BlurImage } from './BlurImage'
import { Lightbox } from './Lightbox'

export type GalleryEntry = {
  id: string | number
  image: string
  caption: string
  category?: string
  tag?: string
  blur?: string
  position?: string
  srcSet?: string
  width?: number
  height?: number
  /** Larger image for the lightbox; falls back to `image`. */
  full?: string
}

const CATEGORY_LABELS: Record<string, string> = {
  food: 'Lezzetler',
  scenic: 'Manzara',
  poster: 'Afişler',
  event: 'Etkinlik',
  other: 'Diğer',
}
const labelOf = (c: string) => CATEGORY_LABELS[c] ?? c

/** The visible chip text leads the name, so voice control ("click Etkinlik") can target the tile. */
const tileLabel = (item: GalleryEntry): string => {
  const chip = item.tag ?? (item.category ? labelOf(item.category) : undefined)
  if (item.caption) return `${chip ? `${chip}: ` : ''}${item.caption} — büyütmek için tıklayın`
  return chip ? `${chip}: görseli büyüt` : 'Görseli büyüt'
}

type Filter = string

export function Gallery({ items }: { items: GalleryEntry[] }) {
  const [filter, setFilter] = useState<Filter>('all')
  const [open, setOpen] = useState<number | null>(null)

  // Distinct categories present, in first-seen order, for the filter chips.
  const categories = items.reduce<string[]>((acc, i) => {
    if (i.category && !acc.includes(i.category)) acc.push(i.category)
    return acc
  }, [])

  const shown = filter === 'all' ? items : items.filter((i) => i.category === filter)

  const chip = (active: boolean) =>
    `rounded-full px-[18px] py-[9px] font-heading text-[13px] font-bold tracking-[0.04em] transition ${
      active ? 'bg-coral-deep text-[#F7F4EA]' : 'border border-[#DED6C0] bg-[#FCFBF6] text-navy hover:border-coral'
    }`

  return (
    <div>
      {categories.length > 1 && (
        <div className="mb-9 flex flex-wrap gap-3">
          <button type="button" onClick={() => setFilter('all')} className={chip(filter === 'all')}>
            Tümü
          </button>
          {categories.map((c) => (
            <button key={c} type="button" onClick={() => setFilter(c)} className={chip(filter === c)}>
              {labelOf(c)}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(260px,100%),1fr))] gap-[22px]">
        {shown.map((item, idx) => (
          <figure
            key={item.id}
            className="m-0 overflow-hidden rounded-2xl border border-[#E4DDC9] bg-[#FCFBF6] transition hover:-translate-y-[5px] hover:shadow-[0_18px_34px_-22px_rgba(22,38,63,.45)]"
          >
            <button
              type="button"
              onClick={(e) => {
                // Safari does not focus a clicked button; the lightbox hands focus back to it on close.
                e.currentTarget.focus()
                setOpen(idx)
              }}
              aria-label={tileLabel(item)}
              className="relative block aspect-[4/3] w-full cursor-zoom-in border-0 bg-transparent p-0"
            >
              <BlurImage
                src={item.image}
                alt={item.caption}
                blur={item.blur}
                position={item.position}
                srcSet={item.srcSet}
                sizes="(min-width: 1440px) 340px, (min-width: 880px) 30vw, (min-width: 600px) 45vw, 92vw"
                width={item.width}
                height={item.height}
                className="h-full w-full"
                imgClassName="h-full w-full object-cover"
              />
              {(item.tag || item.category) && (
                <span className="absolute left-3 top-3 rounded-full bg-coral-deep px-[11px] py-[6px] font-heading text-[11px] font-bold tracking-[0.06em] text-[#F7F4EA]">
                  {item.tag ?? labelOf(item.category as string)}
                </span>
              )}
            </button>
            {item.caption && (
              <figcaption className="px-[22px] pb-6 pt-5 font-heading text-[20px] font-[800] text-navy">
                {item.caption}
              </figcaption>
            )}
          </figure>
        ))}
      </div>

      <Lightbox
        items={shown.map((i) => ({ src: i.full ?? i.image, alt: i.caption, caption: i.caption || undefined }))}
        index={open}
        onClose={() => setOpen(null)}
        onIndexChange={setOpen}
      />
    </div>
  )
}
