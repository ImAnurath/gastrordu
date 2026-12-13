import type { Document } from '@/payload-types'
import { DeadlineText } from '@/components/DeadlineText'
import { ImageLightbox } from '@/components/ImageLightbox'
import { mediaAlt, mediaDims, mediaPosition, mediaSrcSet, mediaUrl } from '@/lib/media'
import { isSafeUrl } from '@/payload/validation/url'
import type { BlockOf } from '../types'

const MEDALS = ['🥇', '🥈', '🥉']
const LABEL = 'mb-[5px] font-heading text-[13px] font-bold uppercase tracking-[0.1em] text-blue-deep'
const VALUE = 'font-body text-lg text-[#3C4A5C]'
const LINK = 'font-body text-lg text-[#3C4A5C] no-underline hover:text-blue-deep'
const EYEBROW = 'mb-4 font-heading text-[13px] font-bold tracking-[0.24em]'

const hostOf = (url: string): string => {
  try {
    return new URL(url).host
  } catch {
    return url
  }
}

export function CompetitionView({ block }: { block: BlockOf<'competition'> }) {
  const app = block.application
  const poster = mediaUrl(block.poster, 'hero')
  const downloads = (block.downloads ?? []).filter(
    (d): d is Document & { url: string } => typeof d === 'object' && d !== null && !!d.url,
  )
  const categories = block.categories ?? []
  const prizes = block.prizes ?? []
  const rules = block.rules ?? []
  const meta = [
    block.dateLabel && { icon: '📅', text: block.dateLabel },
    block.time && { icon: '🕚', text: block.time },
    block.venue && { icon: '📍', text: block.venue },
    block.resultsLabel && { icon: '🏆', text: block.resultsLabel },
  ].filter(Boolean) as { icon: string; text: string }[]
  const officialSource = app?.officialSource && isSafeUrl(app.officialSource) ? app.officialSource : null
  const hasApplication =
    !!app &&
    !!(app.dateLabel || app.deadlineLabel || app.deadline || app.place || app.phone || officialSource || app.note)
  const deadlineText = app?.deadlineLabel ? `Başvurular ${app.deadlineLabel}` : 'Başvurular'

  return (
    <div>
      {/* HEADER */}
      <div className="bg-navy text-[#EDE7D6]">
        <div className="mx-auto max-w-[1440px] px-7 py-[clamp(44px,5vw,68px)]">
          <h2 className="mb-[14px] mt-0 font-heading text-[clamp(38px,5.5vw,66px)] font-black leading-none text-cream">{block.title}</h2>
          {block.motto && (
            <p className="m-0 max-w-[720px] font-script text-[clamp(24px,3.4vw,38px)] font-semibold leading-tight text-blue">{block.motto}</p>
          )}
          {meta.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-x-8 gap-y-2 font-heading text-[15px] font-semibold text-[#B8C2D4]">
              {meta.map((m) => (
                <span key={m.text}>
                  <span aria-hidden="true">{m.icon} </span>
                  {m.text}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* POSTER + APPLICATION */}
      {(poster || hasApplication || downloads.length > 0) && (
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-start gap-[54px] px-7 py-[clamp(56px,7vw,90px)]">
          {poster && (
            <div className="flex-[1_1_340px]">
              <ImageLightbox
                src={mediaUrl(block.poster, 'card') ?? poster}
                full={poster}
                srcSet={mediaSrcSet(block.poster)}
                sizes="(min-width: 520px) 460px, 92vw"
                {...mediaDims(block.poster)}
                alt={mediaAlt(block.poster)}
                position={mediaPosition(block.poster)}
                triggerClassName="group relative block w-full max-w-[460px] cursor-zoom-in overflow-hidden rounded-[18px] shadow-[0_30px_60px_-30px_rgba(22,38,63,.4)]"
                imgClassName="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
              />
            </div>
          )}
          <div className="flex-[1_1_440px]">
            {hasApplication && (
              <>
                <div className={`${EYEBROW} text-coral-deep`}>BAŞVURU</div>
                <h3 className="mb-[22px] mt-0 font-heading text-[clamp(28px,3.6vw,42px)] font-extrabold leading-[1.1] text-navy">
                  {app?.deadline ? (
                    <DeadlineText deadline={app.deadline} open={deadlineText} ended="Başvurular sona erdi" />
                  ) : (
                    deadlineText
                  )}
                </h3>
                <div className="flex flex-col gap-[18px]">
                  {app?.dateLabel && (
                    <div>
                      <div className={LABEL}>Başvuru Tarihleri</div>
                      <div className={VALUE}>{app.dateLabel}</div>
                    </div>
                  )}
                  {app?.place && (
                    <div>
                      <div className={LABEL}>Başvuru Yeri</div>
                      <div className={VALUE}>{app.place}</div>
                    </div>
                  )}
                  {app?.phone && (
                    <div>
                      <div className={LABEL}>İletişim</div>
                      <a href={`tel:${app.phone.replace(/[^\d+]/g, '')}`} className={LINK}>
                        {app.phone}
                      </a>
                    </div>
                  )}
                  {officialSource && (
                    <div>
                      <div className={LABEL}>Resmî Kaynak</div>
                      <a href={officialSource} target="_blank" rel="noopener noreferrer" className={LINK}>
                        {hostOf(officialSource)}
                      </a>
                    </div>
                  )}
                  {app?.note && <p className="m-0 font-body text-[15.5px] leading-relaxed text-[#556578]">{app.note}</p>}
                </div>
              </>
            )}
            {downloads.length > 0 && (
              <div className="mt-7 flex flex-wrap gap-[14px]">
                {downloads.map((d) => (
                  <a
                    key={d.id}
                    href={d.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full bg-coral-deep px-8 py-[15px] font-heading text-base font-bold text-[#F7F4EA] no-underline transition-transform hover:-translate-y-0.5"
                  >
                    {d.title} ↓
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* CATEGORIES + PRIZES */}
      {(categories.length > 0 || prizes.length > 0) && (
        <div className="border-y border-[#DED6C0] bg-[#ECE6D6]">
          <div className="mx-auto flex max-w-[1440px] flex-wrap gap-[54px] px-7 py-[clamp(56px,7vw,90px)]">
            {categories.length > 0 && (
              <div className="flex-[1_1_400px]">
                <div className={`${EYEBROW} text-blue-deep`}>KATEGORİLER</div>
                <div className="flex flex-col gap-[14px]">
                  {categories.map((c, i) => (
                    <div key={c.id ?? i} className="flex items-center gap-[18px] rounded-2xl border border-[#E4DDC9] bg-[#FCFBF6] px-6 py-5">
                      <span className="font-heading text-[28px] font-black leading-none text-[#978A66]">{String(i + 1).padStart(2, '0')}</span>
                      <span className="font-heading text-[17px] font-bold text-navy">{c.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {prizes.length > 0 && (
              <div className="flex-[1_1_320px]">
                <div className={`${EYEBROW} text-coral-deep`}>ÖDÜLLER</div>
                <div className="flex flex-col gap-[14px]">
                  {prizes.map((p, i) => (
                    <div key={p.id ?? i} className="flex items-center justify-between rounded-2xl border border-[#E4DDC9] bg-[#FCFBF6] px-6 py-5">
                      <span className="font-heading text-[15px] font-bold uppercase tracking-[0.06em] text-[#556578]">
                        {MEDALS[i] ? <span aria-hidden="true">{MEDALS[i]} </span> : null}
                        {p.rank}
                      </span>
                      <span className="font-heading text-[19px] font-extrabold text-coral-deep">{p.prize}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* RULES */}
      {rules.length > 0 && (
        <div className="mx-auto max-w-[1440px] px-7 py-[clamp(56px,7vw,90px)]">
          <div className={`${EYEBROW} text-blue-deep`}>KATILIM KURALLARI</div>
          <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(320px,100%),1fr))] gap-[14px] p-0">
            {rules.map((r, i) => (
              <li
                key={r.id ?? i}
                className="rounded-2xl border border-[#E4DDC9] bg-[#FCFBF6] px-6 py-[18px] font-body text-[15px] leading-snug text-[#3C4A5C]"
              >
                {r.text}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
