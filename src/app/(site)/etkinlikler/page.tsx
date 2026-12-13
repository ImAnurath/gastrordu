import type { Metadata } from 'next'
import { EventsListView } from '@/blocks/eventsList/View'
import { PageHeader } from '@/components/PageHeader'
import { PageTransition } from '@/components/PageTransition'
import { listEvents } from '@/lib/cms'

export const metadata: Metadata = {
  title: 'Etkinlikler',
  description: 'Yaklaşan ve geçmiş etkinliklerimiz.',
}

// Events move from "upcoming" to "past" as days pass, without anyone publishing.
export const revalidate = 3600

export default async function EventsArchive() {
  const now = new Date()
  const [upcoming, past] = await Promise.all([listEvents({ mode: 'upcoming', now }), listEvents({ mode: 'past', now })])
  return (
    <PageTransition>
      <PageHeader title="Etkinlikler" crumbs={[{ label: 'Etkinlikler' }]} />
      {/* upcoming soonest first, then the archive newest first */}
      <EventsListView mode="all" morph priorityFirst events={[...upcoming, ...past]} now={now} />
    </PageTransition>
  )
}
