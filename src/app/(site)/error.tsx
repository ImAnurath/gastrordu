'use client' // Error boundaries must be Client Components

import Link from 'next/link'
import { useEffect } from 'react'
import { ReportProblem, errorFingerprint } from '@/components/ReportProblem'

/**
 * Fallback for unexpected errors inside a page of the public site. Shows no error
 * details (only the digest, which matches the server log entry). Next 16.3+ passes
 * `retry` (re-fetch + re-render), preferred over `reset` (re-render only).
 */
export default function SiteError({ error, retry }: { error: unknown; retry: () => void; reset?: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  const digest = error instanceof Error ? (error as Error & { digest?: string }).digest : undefined

  return (
    <section className="mx-auto max-w-[1440px] px-7 py-[clamp(72px,10vw,140px)] text-center">
      <h1 className="m-0 font-heading text-[clamp(28px,3.6vw,42px)] font-extrabold text-navy">Bir sorun oluştu</h1>
      <p className="mx-auto mt-4 max-w-[560px] font-body text-lg text-[#556578]">
        Sayfa şu anda yüklenemedi. Lütfen tekrar deneyin; sorun sürerse biraz sonra yeniden ziyaret edin.
      </p>
      <p className="mx-auto mt-3 max-w-[560px] font-body text-base text-[#556578]">
        Sitemiz şu an yanıt vermiyor olabilir. Lütfen birkaç dakika sonra tekrar deneyin.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-[14px]">
        <button
          type="button"
          onClick={() => retry()}
          className="cursor-pointer rounded-full border-none bg-coral-deep px-8 py-[15px] font-heading text-base font-bold text-[#F7F4EA] transition-transform hover:-translate-y-0.5"
        >
          Tekrar dene
        </button>
        <Link
          href="/"
          className="rounded-full border-[1.5px] border-navy px-8 py-[15px] font-heading text-base font-bold text-navy no-underline transition-transform hover:-translate-y-0.5"
        >
          Ana sayfaya dön
        </Link>
      </div>
      <ReportProblem digest={digest} fingerprint={errorFingerprint(error)} />
    </section>
  )
}
