import type { Block } from 'payload'
import { CardGridBlock } from './cardGrid/config'
import { CollageBlock } from './collage/config'
import { CtaBlock } from './cta/config'
import { GalleryBlock } from './gallery/config'
import { HeroBlock } from './hero/config'
import { ImageTextBlock } from './imageText/config'
import { RichTextBlock } from './richText/config'
import { StatsBlock } from './stats/config'
import { VideoBlock } from './video/config'

/** Blocks available in the page builder. Task 6 appends its data blocks here. */
export const layoutBlocks: Block[] = [
  HeroBlock,
  RichTextBlock,
  ImageTextBlock,
  StatsBlock,
  CardGridBlock,
  GalleryBlock,
  CollageBlock,
  VideoBlock,
  CtaBlock,
]
