import type { Metadata } from 'next'
import { Suspense } from 'react'
import { PageHeader } from '@/components/PageHeader'
import { PageTransition } from '@/components/PageTransition'
import { SearchView } from '@/components/SearchView'

export const metadata: Metadata = {
  title: 'Arama',
  robots: { index: false, follow: true },
}

export default function SearchPage() {
  return (
    <PageTransition>
      <PageHeader title="Arama" subtitle={null} crumbs={[{ label: 'Arama' }]} />
      <section className="mx-auto max-w-[900px] px-7 py-[clamp(40px,6vw,80px)]">
        {/* useSearchParams: the page stays static, only this part waits for the browser */}
        <Suspense fallback={null}>
          <SearchView />
        </Suspense>
      </section>
    </PageTransition>
  )
}
