import { listNews } from '@/lib/cms'
import type { BlockOf } from '../types'
import { NewsListView } from './View'

export async function NewsListBlockComponent({ block }: { block: BlockOf<'newsList'> }) {
  const limit = block.limit && block.limit > 0 ? block.limit : undefined
  const news = await listNews({ limit })
  return <NewsListView title={block.title} news={news} limit={block.limit} showMoreLink={block.showMoreLink} />
}
