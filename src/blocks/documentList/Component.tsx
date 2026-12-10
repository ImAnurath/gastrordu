import type { BlockOf } from '../types'
import { DocumentListView } from './View'

/** Documents are populated by the data layer (depth 2); unpopulated ids are skipped. */
export function DocumentListBlockComponent({ block }: { block: BlockOf<'documentList'> }) {
  return <DocumentListView title={block.title} documents={block.documents} />
}
