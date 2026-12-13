import { describe, expect, it } from 'vitest'
import { render } from '@testing-library/react'
import type { Event, News } from '@/payload-types'
import { EventsListView } from '../eventsList/View'
import { NewsListView } from '../newsList/View'
import { CompetitionView } from '../competition/View'
import { HeroBlockComponent } from '../hero/Component'
import { CardGridBlockComponent } from '../cardGrid/Component'
import { ImageTextBlockComponent } from '../imageText/Component'
import { CollageBlockComponent } from '../collage/Component'
import { GalleryBlockComponent } from '../gallery/Component'
import { PageHeader } from '@/components/PageHeader'
import type { BlockOf } from '../types'
import * as fx from './fixtures'
import { image } from './fixtures'

const now = new Date('2026-06-10T12:00:00+03:00')
const ev = (id: number) =>
  ({ id, title: `Şenlik ${id}`, slug: `e-${id}`, startDate: '2026-07-30T12:00:00.000Z', endDate: '2026-07-31T12:00:00.000Z', coverImage: image(id) }) as Event
const news = (id: number) => ({ id, slug: `h-${id}`, title: `Haber ${id}`, date: '2026-07-11T12:00:00.000Z', coverImage: image(id) }) as News

const imgs = (c: HTMLElement) => Array.from(c.querySelectorAll('img'))
const eager = (el: Element) => el.getAttribute('loading') === 'eager' && el.getAttribute('fetchpriority') === 'high'
const lazy = (el: Element) => el.getAttribute('loading') === 'lazy' && !el.hasAttribute('fetchpriority')

describe('archive cards', () => {
  it('only the first event card loads first, in the upcoming group', () => {
    const { container } = render(<EventsListView mode="all" priorityFirst events={[ev(1), ev(2), ev(3)]} now={now} />)
    const list = imgs(container)
    expect(list).toHaveLength(3)
    expect(eager(list[0])).toBe(true)
    expect(list.slice(1).every(lazy)).toBe(true)
  })

  it('only the first news card loads first', () => {
    const { container } = render(<NewsListView priorityFirst news={[news(1), news(2)]} />)
    const list = imgs(container)
    expect(eager(list[0])).toBe(true)
    expect(lazy(list[1])).toBe(true)
  })

  it('block pages load every card lazily', () => {
    expect(imgs(render(<EventsListView mode="upcoming" events={[ev(1), ev(2)]} now={now} />).container).every(lazy)).toBe(true)
    expect(imgs(render(<NewsListView news={[news(1), news(2)]} />).container).every(lazy)).toBe(true)
  })

  it('cards offer the stored sizes and a size hint, with the original size as attributes', () => {
    const img = imgs(render(<NewsListView news={[news(1)]} />).container)[0]
    expect(img.getAttribute('srcset')).toBe('/media/img-1-thumb.webp 400w, /media/img-1-card.webp 800w, /media/img-1-hero.webp 1000w')
    expect(img.getAttribute('sizes')).toMatch(/92vw$/)
    expect(img).toHaveAttribute('width', '1000')
    expect(img).toHaveAttribute('height', '600')
    expect(img.outerHTML).not.toMatch(/null|undefined/)
  })
})

describe('first screen', () => {
  it('the page header photo loads first, small on the page and large in the dialog', () => {
    const { container } = render(<PageHeader title="Başlık" image={image(1)} />)
    const img = imgs(container)[0]
    expect(eager(img)).toBe(true)
    expect(img.getAttribute('src')).toBe('/media/img-1-card.webp')
    expect(img.getAttribute('srcset')).toContain('400w')
  })

  it('both hero variants load first', () => {
    for (const variant of ['split', 'background'] as const) {
      const { container } = render(<HeroBlockComponent block={{ ...fx.heroFull, variant } as BlockOf<'hero'>} />)
      expect(eager(imgs(container)[0])).toBe(true)
    }
  })
})

describe('hero photo frame', () => {
  it('fills its fixed frame, so the focal point decides what is cropped', () => {
    const media = { ...image(8), focalX: 50, focalY: 100 }
    const { container } = render(<HeroBlockComponent block={{ ...fx.heroFull, variant: 'split', media } as BlockOf<'hero'>} />)
    const wrapper = container.querySelector('button > span')!
    expect(wrapper).toHaveClass('h-full', 'w-full')
    expect(wrapper.querySelector('img')!.style.objectPosition).toBe('50% 100%')
  })
})

describe('below the first screen', () => {
  it('competition poster, collage, card grid, image + text and gallery tiles are lazy and sized', () => {
    const poster = render(<CompetitionView block={{ id: 'c', blockType: 'competition', title: 'Y', poster: image(1) } as unknown as BlockOf<'competition'>} />)
    const collage = render(<CollageBlockComponent block={{ id: 'k', blockType: 'collage', images: [image(2)] } as unknown as BlockOf<'collage'>} />)
    const cards = render(<CardGridBlockComponent block={{ ...fx.cardsImage, cards: [{ id: 'c', title: 'T', image: image(3) }] } as unknown as BlockOf<'cardGrid'>} />)
    const text = render(<ImageTextBlockComponent block={{ ...fx.imageTextNullImage, image: image(4) } as BlockOf<'imageText'>} />)
    const gallery = render(<GalleryBlockComponent block={{ id: 'g', blockType: 'gallery', source: 'selected', images: [image(5)] } as unknown as BlockOf<'gallery'>} />)
    for (const r of [poster, collage, cards, text, gallery]) {
      const list = imgs(r.container)
      expect(list.length).toBeGreaterThan(0)
      for (const img of list) {
        expect(lazy(img)).toBe(true)
        expect(img.getAttribute('srcset')).toContain('400w')
        expect(img.getAttribute('sizes')).toBeTruthy()
        expect(img.outerHTML).not.toMatch(/null|undefined/)
      }
    }
  })

  it('a photo with no sizes still renders, without srcset or null text', () => {
    const bare = { id: 9, alt: 'x', url: '/media/bare.jpg', createdAt: '', updatedAt: '' }
    const { container } = render(<CardGridBlockComponent block={{ ...fx.cardsImage, cards: [{ id: 'c', title: 'T', image: bare }] } as unknown as BlockOf<'cardGrid'>} />)
    const img = imgs(container)[0]
    expect(img).not.toHaveAttribute('srcset')
    expect(img).not.toHaveAttribute('sizes')
    expect(img.outerHTML).not.toMatch(/null|undefined/)
  })

  it('image + text with no sizes has no sizes hint either', () => {
    const bare = { id: 9, alt: 'x', url: '/media/bare.jpg', createdAt: '', updatedAt: '' }
    const img = imgs(render(<ImageTextBlockComponent block={{ ...fx.imageTextNullImage, image: bare } as unknown as BlockOf<'imageText'>} />).container)[0]
    expect(img).not.toHaveAttribute('srcset')
    expect(img).not.toHaveAttribute('sizes')
  })

  it('the focal point survives next to a srcset', () => {
    const at = { ...image(6), focalX: 30, focalY: 70 } as ReturnType<typeof image>
    const cards = render(<CardGridBlockComponent block={{ ...fx.cardsImage, cards: [{ id: 'c', title: 'T', image: at }] } as unknown as BlockOf<'cardGrid'>} />)
    const text = render(<ImageTextBlockComponent block={{ ...fx.imageTextNullImage, image: at } as BlockOf<'imageText'>} />)
    const list = render(<NewsListView news={[{ ...news(7), coverImage: at } as News]} />)
    for (const r of [cards, text, list]) {
      const img = imgs(r.container)[0]
      expect(img.getAttribute('srcset')).toContain('400w')
      expect(img.style.objectPosition).toBe('30% 70%')
    }
  })
})
