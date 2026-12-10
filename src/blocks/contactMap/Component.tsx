import { getSiteSettings } from '@/lib/cms'
import type { BlockOf } from '../types'
import { ContactMapView } from './View'

export async function ContactMapBlockComponent({ block }: { block: BlockOf<'contactMap'> }) {
  const contact = block.showContact ? (await getSiteSettings()).contact : null
  return <ContactMapView title={block.title} showContact={block.showContact} contact={contact} mapEmbedUrl={block.mapEmbedUrl} />
}
