import Link from 'next/link'

export default function NotFound() {
  return (
    <section className="mx-auto max-w-[1440px] px-7 py-[clamp(72px,10vw,140px)] text-center">
      <div className="font-heading text-[clamp(64px,10vw,120px)] font-black leading-none text-coral">404</div>
      <h1 className="mb-0 mt-4 font-heading text-[clamp(28px,3.6vw,42px)] font-extrabold text-navy">Aradığınız sayfa bulunamadı</h1>
      <p className="mx-auto mt-4 max-w-[560px] font-body text-lg text-[#5A6B7E]">
        Sayfa taşınmış, kaldırılmış ya da henüz yayınlanmamış olabilir.
      </p>
      <Link
        href="/"
        className="mt-8 inline-block rounded-full bg-coral px-8 py-[15px] font-heading text-base font-bold text-[#F7F4EA] no-underline transition-transform hover:-translate-y-0.5"
      >
        Ana sayfaya dön
      </Link>
    </section>
  )
}
