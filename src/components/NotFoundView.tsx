import Link from 'next/link'

export type NotFoundSuggestion = { href: string; title: string; meta?: string }

const COPY = {
  event: {
    title: 'Bu etkinlik bulunamadı ya da artık yayında değil',
    text: 'Bağlantı değişmiş ya da etkinlik kaldırılmış olabilir.',
    href: '/etkinlikler',
    cta: 'Tüm etkinlikler',
  },
  news: {
    title: 'Bu haber bulunamadı ya da artık yayında değil',
    text: 'Bağlantı değişmiş ya da haber kaldırılmış olabilir.',
    href: '/haberler',
    cta: 'Tüm haberler',
  },
  page: {
    title: 'Bu sayfa bulunamadı ya da artık yayında değil',
    text: 'Bağlantı değişmiş ya da sayfa kaldırılmış olabilir.',
    href: '/',
    cta: 'Ana sayfaya dön',
  },
  generic: {
    title: 'Aradığınız sayfa bulunamadı',
    text: 'Sayfa taşınmış, kaldırılmış ya da henüz yayınlanmamış olabilir.',
    href: '/',
    cta: 'Ana sayfaya dön',
  },
} as const

export function NotFoundView({
  section,
  suggestions,
}: {
  section: 'event' | 'news' | 'page' | 'generic'
  suggestions?: NotFoundSuggestion[]
}) {
  const copy = COPY[section]
  return (
    <section className="mx-auto max-w-[1440px] px-7 py-[clamp(72px,10vw,140px)] text-center">
      <div className="font-heading text-[clamp(64px,10vw,120px)] font-black leading-none text-coral-deep">404</div>
      <h1 className="mb-0 mt-4 font-heading text-[clamp(28px,3.6vw,42px)] font-extrabold text-navy">{copy.title}</h1>
      <p className="mx-auto mt-4 max-w-[560px] font-body text-lg text-[#556578]">{copy.text}</p>
      <Link
        href={copy.href}
        className="mt-8 inline-block rounded-full bg-coral-deep px-8 py-[15px] font-heading text-base font-bold text-[#F7F4EA] no-underline transition-transform hover:-translate-y-0.5"
      >
        {copy.cta}
      </Link>
      <p className="mb-0 mt-6 font-body text-base">
        <Link href="/arama" className="font-semibold text-navy underline underline-offset-4">
          Sitede arayın
        </Link>
      </p>
      {suggestions && suggestions.length > 0 && (
        <div className="mx-auto mt-14 max-w-[560px] text-left">
          <h2 className="m-0 font-heading text-xl font-extrabold text-navy">Bunlar ilginizi çekebilir</h2>
          <ul className="m-0 mt-4 list-none space-y-3 p-0">
            {suggestions.map((s) => (
              <li key={s.href}>
                <Link
                  href={s.href}
                  className="block rounded-2xl bg-white px-5 py-4 font-heading font-bold text-navy no-underline shadow-sm transition-transform hover:-translate-y-0.5"
                >
                  {s.title}
                  {s.meta && <span className="mt-1 block font-body text-sm font-normal text-[#556578]">{s.meta}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
