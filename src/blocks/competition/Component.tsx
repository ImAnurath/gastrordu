import type { BlockOf } from '../types'
import { CompetitionView } from './View'

export function CompetitionBlockComponent({ block }: { block: BlockOf<'competition'> }) {
  return <CompetitionView block={block} />
}
