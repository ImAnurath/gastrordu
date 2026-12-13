import type { Document } from '@/payload-types'

type DocRef = Document | number | string

const isDoc = (d: DocRef): d is Document & { url: string } =>
  typeof d === 'object' && d !== null && typeof d.url === 'string' && d.url.length > 0

export function DocumentListView({ title, documents }: { title?: string | null; documents?: DocRef[] | null }) {
  const docs = (documents ?? []).filter(isDoc)
  if (docs.length === 0) return null

  return (
    <div className="mx-auto max-w-[1440px] px-7 py-[clamp(56px,7vw,96px)]">
      {title && (
        <h2 className="mb-[34px] mt-0 font-heading text-[clamp(30px,4vw,46px)] font-extrabold leading-[1.05] text-navy">{title}</h2>
      )}
      <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(300px,100%),1fr))] gap-[14px] p-0">
        {docs.map((d) => (
          <li key={d.id}>
            <a
              href={d.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-4 rounded-2xl border border-[#E4DDC9] bg-[#FCFBF6] px-6 py-5 font-heading text-[16px] font-bold text-navy no-underline transition hover:-translate-y-[3px]"
            >
              <span>{d.title}</span>
              <span className="text-coral-deep" aria-hidden="true">↓</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
