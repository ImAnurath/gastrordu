import { Announcements } from '@/components/Announcements'
import { toAnnouncementView } from '@/lib/announcements'
import { listActiveAnnouncements } from '@/lib/cms'
import type { Announcement } from '@/payload-types'
import type { BlockOf } from '../types'

export async function AnnouncementsBlockComponent({ block }: { block: BlockOf<'announcements'> }) {
  const docs: Announcement[] =
    block.mode === 'selected'
      ? (block.items ?? []).filter((a): a is Announcement => typeof a === 'object' && a !== null)
      : await listActiveAnnouncements()
  return <Announcements items={docs.map((a) => toAnnouncementView(a))} />
}
