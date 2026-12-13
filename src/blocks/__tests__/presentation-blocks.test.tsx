import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { RenderBlocks } from '../RenderBlocks'
import { HeroBlockComponent } from '../hero/Component'
import { StatsBlockComponent } from '../stats/Component'
import { CardGridBlockComponent } from '../cardGrid/Component'
import { GalleryBlockComponent } from '../gallery/Component'
import { ImageTextBlockComponent } from '../imageText/Component'
import { VideoBlockComponent } from '../video/Component'
import { CollageBlockComponent } from '../collage/Component'
import type { Media } from '@/payload-types'
import type { BlockOf } from '../types'
import * as fx from './fixtures'

const focal = (id: number, x?: number, y?: number) => ({ ...fx.image(id), focalX: x, focalY: y }) as Media
const posOf = (el: Element | null) => (el as HTMLElement | null)?.style.objectPosition

describe('focal point', () => {
  it('hero split and background crop around it', () => {
    for (const variant of ['split', 'background'] as const) {
      const at = render(<HeroBlockComponent block={{ ...fx.heroFull, variant, media: focal(1, 30, 70) } as BlockOf<'hero'>} />)
      expect(posOf(at.container.querySelector('img'))).toBe('30% 70%')
      at.unmount()
      const none = render(<HeroBlockComponent block={{ ...fx.heroFull, variant } as BlockOf<'hero'>} />)
      expect(none.container.querySelector('img')?.getAttribute('style') ?? '').not.toContain('object-position')
      none.unmount()
    }
  })

  it('card grid, image + text, collage and gallery tile crop around it', () => {
    const cards = { ...fx.cardsImage, cards: [{ id: 'c', title: 'T', image: focal(2, 30, 70) }] } as unknown as BlockOf<'cardGrid'>
    expect(posOf(render(<CardGridBlockComponent block={cards} />).container.querySelector('img'))).toBe('30% 70%')

    const it1 = { ...fx.imageTextNullImage, image: focal(2, 30, 70) } as BlockOf<'imageText'>
    expect(posOf(render(<ImageTextBlockComponent block={it1} />).container.querySelector('img'))).toBe('30% 70%')

    const collage = { id: 'k', blockType: 'collage', images: [focal(2, 30, 70), focal(3)] } as unknown as BlockOf<'collage'>
    const imgs = render(<CollageBlockComponent block={collage} />).container.querySelectorAll('img')
    expect(posOf(imgs[0])).toBe('30% 70%')
    expect(imgs[1].getAttribute('style') ?? '').not.toContain('object-position')

    const gallery = { id: 'g', blockType: 'gallery', source: 'selected', images: [focal(2, 30, 70)] } as unknown as BlockOf<'gallery'>
    const tile = render(<GalleryBlockComponent block={gallery} />).container.querySelector('figure img')
    expect(posOf(tile)).toBe('30% 70%')
  })

  it('cards without a focal point (or at 50/50) have no object-position', () => {
    const cards = { ...fx.cardsImage, cards: [{ id: 'c', title: 'T', image: focal(2, 50, 50) }] } as unknown as BlockOf<'cardGrid'>
    expect(render(<CardGridBlockComponent block={cards} />).container.querySelector('img')?.getAttribute('style') ?? '').not.toContain('object-position')
  })
})

describe('hero', () => {
  it('split renders title, badge lines and the media image', () => {
    const { container } = render(<HeroBlockComponent block={fx.heroFull} />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/ORDU\s*GASTRONOMİ/)
    expect(screen.getByText('Festivali')).toBeInTheDocument()
    for (const t of ['30–31', 'TEMMUZ', '2026']) expect(screen.getByText(t)).toBeInTheDocument()
    expect(container.querySelector('img')).toHaveAttribute('src', '/media/img-1-card.webp')
    expect(screen.getByRole('link', { name: 'Programı İncele' })).toHaveAttribute('href', 'https://example.com')
  })

  it('tells the title how wide its widest word is, and only caps the size where container units work', () => {
    const h1 = (title: string) => {
      const { container, unmount } = render(<HeroBlockComponent block={{ ...fx.heroFull, title } as BlockOf<'hero'>} />)
      const el = container.querySelector('h1') as HTMLElement
      const out = { em: el.style.getPropertyValue('--title-em'), cls: el.className }
      unmount()
      return out
    }
    expect(h1('ORDU GASTRONOMİ').em).toBe('8.17')
    expect(h1('Ordu Gastronomi').em).not.toBe('8.17')
    // the plain clamp is the base; the cqi cap sits behind @supports
    const { cls } = h1('ORDU')
    expect(cls).toContain('text-[clamp(34px,8.5vw,104px)]')
    expect(cls).toContain('supports-[font-size:1cqi]:text-[length:min(')
  })

  it('hero without image renders text-only', () => {
    const { container } = render(<HeroBlockComponent block={fx.heroNoImage} />)
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument()
    expect(container.querySelector('img')).toBeNull()
  })
})

describe('stats', () => {
  it('renders each value and label', () => {
    render(<StatsBlockComponent block={fx.stats} />)
    for (const t of ['2', 'Gün', '50+', 'Stant & Üretici']) expect(screen.getByText(t)).toBeInTheDocument()
  })
})

describe('cardGrid', () => {
  it('numbered style prefixes 01, 02', () => {
    render(<CardGridBlockComponent block={fx.cardsNumbered} />)
    expect(screen.getByText('01')).toBeInTheDocument()
    expect(screen.getByText('02')).toBeInTheDocument()
  })
  it('image style renders tags and tolerates unpopulated image ids', () => {
    const { container } = render(<CardGridBlockComponent block={fx.cardsImage} />)
    expect(screen.getByText('COĞRAFİ İŞARET')).toBeInTheDocument()
    expect(screen.getByText('DENİZ')).toBeInTheDocument()
    expect(container.querySelectorAll('img')).toHaveLength(1)
  })
})

describe('gallery', () => {
  it('renders nothing for empty gallery', () => {
    const { container } = render(<GalleryBlockComponent block={fx.galleryEmpty} />)
    expect(container).toBeEmptyDOMElement()
  })
})

describe('imageText', () => {
  it('tolerates null image', () => {
    const { container } = render(<ImageTextBlockComponent block={fx.imageTextNullImage} />)
    expect(screen.getByText('Hakkında')).toBeInTheDocument()
    expect(container.querySelector('img')).toBeNull()
  })
})

describe('gallery data', () => {
  it('category source with no resolved images renders nothing', () => {
    const block = { ...fx.galleryEmpty, source: 'category', category: 'food' } as never
    expect(render(<GalleryBlockComponent block={block} />).container).toBeEmptyDOMElement()
  })
})

describe('video', () => {
  it('link source renders a nocookie iframe', () => {
    const { container } = render(<VideoBlockComponent block={fx.videoLink} />)
    const frame = container.querySelector('iframe')
    expect(frame).toHaveAttribute('src', 'https://www.youtube-nocookie.com/embed/abc123')
    expect(frame).toHaveAttribute('loading', 'lazy')
    expect(frame).toHaveAttribute('referrerpolicy', 'strict-origin-when-cross-origin')
  })
  it('invalid URL renders nothing', () => {
    const { container } = render(<VideoBlockComponent block={fx.videoBad} />)
    expect(container).toBeEmptyDOMElement()
  })
})

describe('RenderBlocks', () => {
  it('renders nothing for unknown blockType without throwing', () => {
    const blocks = [{ id: 'z', blockType: 'doesNotExist' }] as never
    const { container } = render(<RenderBlocks blocks={blocks} />)
    expect(container).toBeEmptyDOMElement()
  })
  it('handles null/undefined', () => {
    expect(render(<RenderBlocks blocks={null} />).container).toBeEmptyDOMElement()
    expect(render(<RenderBlocks blocks={undefined} />).container).toBeEmptyDOMElement()
  })
  it('wraps blocks in a section with id from anchor', () => {
    const { container } = render(<RenderBlocks blocks={[{ ...fx.stats, anchor: 'rakamlar' }]} />)
    expect(container.querySelector('section#rakamlar')).not.toBeNull()
  })
  it('passes galleryImages through to a gallery block', () => {
    const block = { ...fx.galleryEmpty, id: 'g1', source: 'category', category: 'food' } as never
    const { container } = render(<RenderBlocks blocks={[block]} galleryImages={{ g1: [fx.image(5, 'Hamsi')] }} />)
    expect(container.querySelector('img')).toHaveAttribute('src', '/media/img-5-card.webp')
  })
  it('omits id when there is no anchor', () => {
    const { container } = render(<RenderBlocks blocks={[fx.stats]} />)
    expect(container.querySelector('section')).not.toHaveAttribute('id')
  })
})
