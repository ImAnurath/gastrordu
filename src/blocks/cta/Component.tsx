import type { BlockOf } from '../types'
import { CmsLink } from '../CmsLink'

export function CtaBlockComponent({ block }: { block: BlockOf<'cta'> }) {
  if (!block.title) return null
  const coral = block.background === 'coral'
  return (
    <div className={coral ? 'bg-coral-deep text-cream' : 'bg-navy text-cream'}>
      <div className="mx-auto flex max-w-[1440px] flex-col items-center gap-5 px-7 py-[clamp(48px,6vw,84px)] text-center">
        <h2 className="m-0 font-heading text-[clamp(28px,3.6vw,42px)] font-extrabold leading-[1.1]">{block.title}</h2>
        {block.text && <p className="m-0 max-w-[640px] font-body text-lg leading-relaxed opacity-90">{block.text}</p>}
        <CmsLink
          link={block.button}
          className={`mt-2 rounded-full px-8 py-[15px] font-heading text-base font-bold no-underline transition-transform hover:-translate-y-0.5 ${
            coral ? 'bg-navy text-cream' : 'bg-coral-deep text-cream'
          }`}
        />
      </div>
    </div>
  )
}
