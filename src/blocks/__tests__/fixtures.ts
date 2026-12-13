import type { Media } from '@/payload-types'
import type { BlockOf } from '../types'

export const image = (id: number, alt = `Görsel ${id}`): Media =>
  ({
    id,
    alt,
    url: `/media/img-${id}.jpg`,
    mimeType: 'image/jpeg',
    width: 1000,
    height: 600,
    sizes: {
      thumbnail: { url: `/media/img-${id}-thumb.webp`, width: 400 },
      card: { url: `/media/img-${id}-card.webp`, width: 800 },
      hero: { url: `/media/img-${id}-hero.webp`, width: 1000 },
    },
    createdAt: '',
    updatedAt: '',
  }) as Media

const base = { id: 'b1', blockName: null, anchor: null }

export const heroFull = {
  ...base,
  blockType: 'hero',
  variant: 'split',
  eyebrow: 'YEDAŞ SUNAR',
  title: 'ORDU GASTRONOMİ',
  scriptTitle: 'Festivali',
  text: 'Açıklama metni',
  media: image(1, 'Manzara'),
  badge: { line1: '30–31', line2: 'TEMMUZ', line3: '2026' },
  buttons: [{ id: 'x', link: { type: 'external', url: 'https://example.com', label: 'Programı İncele' } }],
} as BlockOf<'hero'>

export const heroNoImage = { ...heroFull, media: null, badge: undefined } as BlockOf<'hero'>

export const stats = {
  ...base,
  blockType: 'stats',
  items: [
    { id: 'a', value: '2', label: 'Gün' },
    { id: 'b', value: '50+', label: 'Stant & Üretici' },
  ],
} as BlockOf<'stats'>

export const cardsNumbered = {
  ...base,
  blockType: 'cardGrid',
  style: 'numbered',
  title: 'İki gün, sayısız deneyim',
  cards: [
    { id: 'c1', title: 'Şef Workshop', text: 'Canlı mutfak' },
    { id: 'c2', title: 'Lezzet Sokağı', text: 'Yöresel' },
  ],
} as BlockOf<'cardGrid'>

export const cardsImage = {
  ...base,
  blockType: 'cardGrid',
  style: 'image',
  cards: [
    { id: 'c1', title: 'Fındık', text: 'Tescilli', tag: 'COĞRAFİ İŞARET', image: image(2, 'Fındık') },
    { id: 'c2', title: 'Hamsi', text: 'Taze', tag: 'DENİZ', image: 7 },
  ],
} as unknown as BlockOf<'cardGrid'>

export const galleryEmpty = { ...base, blockType: 'gallery', source: 'selected', images: [] } as unknown as BlockOf<'gallery'>

export const imageTextNullImage = {
  ...base,
  blockType: 'imageText',
  title: 'Hakkında',
  image: null,
  imagePosition: 'right',
  background: 'sand',
  content: null,
} as unknown as BlockOf<'imageText'>

export const videoLink = {
  ...base,
  blockType: 'video',
  source: 'link',
  title: 'Tanıtım',
  url: 'https://www.youtube.com/watch?v=abc123',
} as BlockOf<'video'>

export const videoBad = { ...videoLink, url: 'https://evil.example/x' } as BlockOf<'video'>
