import type { Block } from 'payload'
import { AnnouncementsBlock } from './announcements/config'
import { CardGridBlock } from './cardGrid/config'
import { CollageBlock } from './collage/config'
import { CompetitionBlock } from './competition/config'
import { ContactMapBlock } from './contactMap/config'
import { CtaBlock } from './cta/config'
import { DocumentListBlock } from './documentList/config'
import { EventsListBlock } from './eventsList/config'
import { GiProductsBlock } from './giProducts/config'
import { NewsListBlock } from './newsList/config'
import { ProgramBlock } from './program/config'
import { GalleryBlock } from './gallery/config'
import { HeroBlock } from './hero/config'
import { ImageTextBlock } from './imageText/config'
import { RichTextBlock } from './richText/config'
import { StatsBlock } from './stats/config'
import { VideoBlock } from './video/config'

/** Blocks available in the page builder. Includes the data blocks (events, news, announcements, program, GI, competition, documents, contact/map). */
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
  EventsListBlock,
  NewsListBlock,
  AnnouncementsBlock,
  ProgramBlock,
  GiProductsBlock,
  CompetitionBlock,
  DocumentListBlock,
  ContactMapBlock,
]
