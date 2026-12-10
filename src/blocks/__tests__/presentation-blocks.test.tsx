import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { RenderBlocks } from '../RenderBlocks'
import { HeroBlockComponent } from '../hero/Component'
import { StatsBlockComponent } from '../stats/Component'
import { CardGridBlockComponent } from '../cardGrid/Component'
import { GalleryBlockComponent } from '../gallery/Component'
import { ImageTextBlockComponent } from '../imageText/Component'
import { VideoBlockComponent } from '../video/Component'
import * as fx from './fixtures'

describe('hero', () => {
  it('split renders title, badge lines and the media image', () => {
    const { container } = render(<HeroBlockComponent block={fx.heroFull} />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/ORDU\s*GASTRONOMİ/)
    expect(screen.getByText('Festivali')).toBeInTheDocument()
    for (const t of ['30–31', 'TEMMUZ', '2026']) expect(screen.getByText(t)).toBeInTheDocument()
    expect(container.querySelector('img')).toHaveAttribute('src', '/media/img-1-hero.webp')
    expect(screen.getByRole('link', { name: 'Programı İncele' })).toHaveAttribute('href', 'https://example.com')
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
