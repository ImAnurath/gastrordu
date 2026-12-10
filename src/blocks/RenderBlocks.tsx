import type { ReactNode } from 'react'
import type { Event, Media, Page } from '@/payload-types'
import { AnnouncementsBlockComponent } from './announcements/Component'
import { CompetitionBlockComponent } from './competition/Component'
import { ContactMapBlockComponent } from './contactMap/Component'
import { DocumentListBlockComponent } from './documentList/Component'
import { EventsListBlockComponent } from './eventsList/Component'
import { GiProductsBlockComponent } from './giProducts/Component'
import { NewsListBlockComponent } from './newsList/Component'
import { ProgramBlockComponent } from './program/Component'
import { CardGridBlockComponent } from './cardGrid/Component'
import { CollageBlockComponent } from './collage/Component'
import { CtaBlockComponent } from './cta/Component'
import { GalleryBlockComponent } from './gallery/Component'
import { HeroBlockComponent } from './hero/Component'
import { ImageTextBlockComponent } from './imageText/Component'
import { RichTextBlockComponent } from './richText/Component'
import { StatsBlockComponent } from './stats/Component'
import type { LayoutBlock } from './types'
import { VideoBlockComponent } from './video/Component'

type Blocks = Page['layout'] | Event['layout'] | null | undefined

const renderBlock = (block: LayoutBlock, galleryImages?: Record<string, Media[]>, currentEvent?: Event | null): ReactNode => {
  switch (block.blockType) {
    case 'hero':
      return <HeroBlockComponent block={block} />
    case 'richText':
      return <RichTextBlockComponent block={block} />
    case 'imageText':
      return <ImageTextBlockComponent block={block} />
    case 'stats':
      return <StatsBlockComponent block={block} />
    case 'cardGrid':
      return <CardGridBlockComponent block={block} />
    case 'gallery':
      return <GalleryBlockComponent block={block} images={block.id ? galleryImages?.[block.id] : undefined} />
    case 'collage':
      return <CollageBlockComponent block={block} />
    case 'video':
      return <VideoBlockComponent block={block} />
    case 'cta':
      return <CtaBlockComponent block={block} />
    case 'eventsList':
      return <EventsListBlockComponent block={block} />
    case 'newsList':
      return <NewsListBlockComponent block={block} />
    case 'announcements':
      return <AnnouncementsBlockComponent block={block} />
    case 'program':
      return <ProgramBlockComponent block={block} currentEvent={currentEvent} />
    case 'giProducts':
      return <GiProductsBlockComponent block={block} />
    case 'competition':
      return <CompetitionBlockComponent block={block} />
    case 'documentList':
      return <DocumentListBlockComponent block={block} />
    case 'contactMap':
      return <ContactMapBlockComponent block={block} />
    default:
      return null // unknown / not-yet-supported blocks render nothing
  }
}

/**
 * Renders a page/event layout. `galleryImages` maps a gallery block id to images
 * already resolved by the data layer (needed for `source: 'category'` galleries).
 */
export function RenderBlocks({
  blocks,
  galleryImages,
  currentEvent,
}: {
  blocks: Blocks
  galleryImages?: Record<string, Media[]>
  /** The event page being rendered; `program` blocks without an event fall back to it. */
  currentEvent?: Event | null
}) {
  if (!blocks?.length) return null
  return (
    <>
      {(blocks as LayoutBlock[]).map((block, i) => {
        const content = renderBlock(block, galleryImages, currentEvent)
        if (!content) return null
        const anchor = (block as { anchor?: string | null }).anchor
        return (
          <section key={block.id ?? i} id={anchor || undefined}>
            {content}
          </section>
        )
      })}
    </>
  )
}
