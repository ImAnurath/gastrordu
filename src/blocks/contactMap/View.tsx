import type { SiteSetting } from '@/payload-types'
import { isGoogleMapsEmbed } from '@/lib/map'
import { isSafeUrl } from '@/payload/validation/url'

const LABEL = 'mb-[5px] font-heading text-[13px] font-bold uppercase tracking-[0.1em] text-blue-deep'
const VALUE = 'font-body text-lg text-[#3C4A5C] no-underline hover:text-blue-deep'

export function ContactMapView({
  title,
  showContact,
  contact,
  mapEmbedUrl,
}: {
  title?: string | null
  showContact?: boolean | null
  contact?: SiteSetting['contact'] | null
  mapEmbedUrl?: string | null
}) {
  const showMap = !!mapEmbedUrl && isGoogleMapsEmbed(mapEmbedUrl)
  const rows = showContact && contact ? contact : null
  const hasContact = !!rows && !!(rows.address || rows.phone || rows.email || rows.web)
  if (!hasContact && !showMap && !title) return null

  return (
    <div className="mx-auto max-w-[1440px] px-7 py-[clamp(56px,7vw,96px)]">
      {title && (
        <h2 className="mb-[34px] mt-0 font-heading text-[clamp(30px,4vw,46px)] font-extrabold leading-[1.05] text-navy">{title}</h2>
      )}
      <div className="flex flex-wrap items-start gap-12">
        {hasContact && rows && (
          <div className="flex flex-[1_1_320px] flex-col gap-[22px]">
            {rows.address && (
              <div>
                <div className={LABEL}>Adres</div>
                <div className="whitespace-pre-line font-body text-lg text-[#3C4A5C]">{rows.address}</div>
              </div>
            )}
            {rows.phone && (
              <div>
                <div className={LABEL}>Telefon</div>
                <a href={`tel:${rows.phone.replace(/[^\d+]/g, '')}`} className={VALUE}>
                  {rows.phone}
                </a>
              </div>
            )}
            {rows.email && (
              <div>
                <div className={LABEL}>E-posta</div>
                <a href={`mailto:${rows.email}`} className={VALUE}>
                  {rows.email}
                </a>
              </div>
            )}
            {rows.web && isSafeUrl(rows.web) && (
              <div>
                <div className={LABEL}>Web</div>
                <a href={rows.web} target="_blank" rel="noopener noreferrer" className={VALUE}>
                  {rows.web}
                </a>
              </div>
            )}
          </div>
        )}
        {showMap && (
          <div className="h-[360px] flex-[2_1_420px] overflow-hidden rounded-[18px] border border-[#DED6C0]">
            <iframe
              src={mapEmbedUrl!}
              title={title ? `${title} haritası` : 'Etkinlik alanı haritası'}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-full w-full border-0"
            />
          </div>
        )}
      </div>
    </div>
  )
}
