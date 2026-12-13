import type { Metadata } from 'next'
import { NewsListView } from '@/blocks/newsList/View'
import { PageHeader } from '@/components/PageHeader'
import { PageTransition } from '@/components/PageTransition'
import { listNews } from '@/lib/cms'

export const metadata: Metadata = {
  title: 'Haberler',
  description: 'Duyurular, başvuru çağrıları ve program haberleri.',
}

// Hourly backstop; publishes revalidate immediately.
export const revalidate = 3600

export default async function NewsList() {
  const news = await listNews()
  return (
    <PageTransition>
      <PageHeader title="Haberler" subtitle={null} crumbs={[{ label: 'Haberler' }]} />
      {news.length > 0 ? (
        <NewsListView news={news} morph priorityFirst />
      ) : (
        <p className="mx-auto max-w-[1440px] px-7 py-[clamp(56px,7vw,96px)] font-body text-lg text-[#5A6B7E]">
          Henüz haber yayınlanmadı.
        </p>
      )}
    </PageTransition>
  )
}
