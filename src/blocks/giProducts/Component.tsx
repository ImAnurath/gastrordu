import { listGiProducts } from '@/lib/cms'
import type { BlockOf } from '../types'
import { GiProductsView } from './View'

export async function GiProductsBlockComponent({ block }: { block: BlockOf<'giProducts'> }) {
  const products = await listGiProducts()
  return <GiProductsView title={block.title} intro={block.intro} products={products} />
}
