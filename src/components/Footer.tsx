import Link from 'next/link'
import type { FooterData, NavLink } from '@/lib/site'

const HEADING = 'mb-4 font-heading text-[13px] font-bold uppercase tracking-[0.14em] text-[#6E7C92]'
const LINK = 'text-[#C3CCDB] no-underline hover:text-blue'

const QuickLink = ({ link }: { link: NavLink }) =>
  link.href.startsWith('/') ? (
    <Link href={link.href} className={LINK}>
      {link.label}
    </Link>
  ) : (
    <a href={link.href} className={LINK} {...(/^https?:/i.test(link.href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {link.label}
    </a>
  )

/** Brand words: all but the last in cream, the last in blue ("ORDU GASTRONOMİ FESTİVALİ"). */
const Brand = ({ siteName }: { siteName: string }) => {
  const words = siteName.trim().toLocaleUpperCase('tr-TR').split(/\s+/)
  if (words.length < 2) return <>{words.join(' ')}</>
  return (
    <>
      {words.slice(0, -1).join(' ')} <span className="text-blue">{words[words.length - 1]}</span>
    </>
  )
}

export function Footer({ siteName, about, quickLinks, socials, contact, sponsors }: FooterData) {
  const hasContact = !!(contact.address || contact.phone || contact.email || contact.web)
  return (
    <footer className="bg-navy text-[#C3CCDB]">
      <div className="mx-auto max-w-[1440px] px-7 pb-7 pt-[60px]">
        <div className="flex flex-wrap justify-between gap-10">
          {/* Brand + description + socials */}
          <div className="max-w-[420px] flex-[1_1_320px]">
            <div className="font-heading text-[22px] font-black text-cream">
              <Brand siteName={siteName} />
            </div>
            {about && <p className="mt-4 whitespace-pre-line font-body text-[15.5px] leading-relaxed text-[#9AA6BB]">{about}</p>}
            {socials.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-[14px] font-heading text-sm font-semibold">
                {socials.map((s) => (
                  <a key={s.href} href={s.href} target="_blank" rel="noopener noreferrer" className="text-blue no-underline">
                    {s.label}
                  </a>
                ))}
              </div>
            )}
          </div>

          {quickLinks.length > 0 && (
            <div className="flex-[0_1_200px]">
              <div className={HEADING}>Hızlı Linkler</div>
              <div className="flex flex-col gap-[11px] font-body text-base">
                {quickLinks.map((l) => (
                  <QuickLink key={`${l.href}-${l.label}`} link={l} />
                ))}
              </div>
            </div>
          )}

          {(hasContact || sponsors.length > 0) && (
            <div className="flex-[0_1_240px]">
              {hasContact && (
                <>
                  <div className={HEADING}>İletişim</div>
                  <address className="flex flex-col gap-2 font-body text-[15px] not-italic text-[#9AA6BB]">
                    {contact.address && <span className="whitespace-pre-line">{contact.address}</span>}
                    {contact.phone && (
                      <a href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`} className={LINK}>
                        {contact.phone}
                      </a>
                    )}
                    {contact.email && (
                      <a href={`mailto:${contact.email}`} className={LINK}>
                        {contact.email}
                      </a>
                    )}
                    {contact.web && (
                      <a href={contact.web} target="_blank" rel="noopener noreferrer" className={LINK}>
                        {contact.web.replace(/^https?:\/\//i, '').replace(/\/$/, '')}
                      </a>
                    )}
                  </address>
                </>
              )}
              {sponsors.length > 0 && (
                <>
                  <div className={`${HEADING} ${hasContact ? 'mt-5' : ''} !mb-0`}>Sponsor</div>
                  {sponsors.map((sp) => (
                    <div key={`${sp.tier}-${sp.names.join()}`} className="mt-2 font-body text-sm text-[#9AA6BB]">
                      {sp.tier ? `${sp.tier}: ` : ''}
                      {sp.names.join(', ')}
                    </div>
                  ))}
                </>
              )}
            </div>
          )}
        </div>

        <div className="mt-11 flex flex-wrap justify-between gap-x-[18px] gap-y-2 border-t border-[#2A3B54] pt-[22px] font-heading text-[13px] text-[#6E7C92]">
          <span>
            {siteName} © {new Date().getFullYear()} · Tüm hakları saklıdır.
          </span>
          {contact.address && <span>{contact.address.split('\n')[0]}</span>}
        </div>
      </div>
    </footer>
  )
}
