import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { Lightbox } from '../Lightbox'
import { ImageLightbox } from '../ImageLightbox'
import { Gallery } from '../Gallery'

const items = [
  { src: '/1.jpg', alt: 'Bir', caption: 'Birinci' },
  { src: '/2.jpg', alt: 'İki' },
  { src: '/3.jpg', alt: 'Üç' },
]

function Harness({ onClose = () => {}, start = 0 }: { onClose?: () => void; start?: number }) {
  const [i, setI] = useState<number | null>(start)
  return <Lightbox items={items} index={i} onClose={onClose} onIndexChange={setI} />
}

describe('Lightbox', () => {
  it('renders nothing when index is null', () => {
    render(<Lightbox items={items} index={null} onClose={() => {}} onIndexChange={() => {}} />)
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('shows a counter and wraps around with the arrow keys', () => {
    render(<Harness />)
    expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true')
    expect(screen.getByText('1 / 3')).toBeInTheDocument()
    fireEvent.keyDown(document, { key: 'ArrowLeft' })
    expect(screen.getByText('3 / 3')).toBeInTheDocument()
    fireEvent.keyDown(document, { key: 'ArrowRight' })
    expect(screen.getByText('1 / 3')).toBeInTheDocument()
    fireEvent.keyDown(document, { key: 'ArrowRight' })
    expect(screen.getByText('2 / 3')).toBeInTheDocument()
  })

  it('closes on Escape and on the Kapat button', () => {
    const onClose = vi.fn()
    render(<Harness onClose={onClose} />)
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(1)
    fireEvent.click(screen.getByLabelText('Kapat'))
    expect(onClose).toHaveBeenCalledTimes(2)
  })

  it('moves with the Önceki and Sonraki buttons', () => {
    render(<Harness />)
    fireEvent.click(screen.getByLabelText('Sonraki'))
    expect(screen.getByText('2 / 3')).toBeInTheDocument()
    fireEvent.click(screen.getByLabelText('Önceki'))
    expect(screen.getByText('1 / 3')).toBeInTheDocument()
  })

  it('swipes: 100 px left goes next, 20 px does nothing', () => {
    render(<Harness />)
    const dialog = screen.getByRole('dialog')
    fireEvent.pointerDown(dialog, { clientX: 200, clientY: 50 })
    fireEvent.pointerUp(dialog, { clientX: 180, clientY: 50 })
    expect(screen.getByText('1 / 3')).toBeInTheDocument()
    fireEvent.pointerDown(dialog, { clientX: 200, clientY: 50 })
    fireEvent.pointerUp(dialog, { clientX: 100, clientY: 50 })
    expect(screen.getByText('2 / 3')).toBeInTheDocument()
    fireEvent.pointerDown(dialog, { clientX: 100, clientY: 50 })
    fireEvent.pointerUp(dialog, { clientX: 200, clientY: 50 })
    expect(screen.getByText('1 / 3')).toBeInTheDocument()
  })

  it('closes on a backdrop click but not on a click inside the image', () => {
    const onClose = vi.fn()
    render(<Harness onClose={onClose} />)
    fireEvent.click(screen.getByRole('dialog').querySelector('img') as HTMLElement)
    expect(onClose).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('dialog'))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('does not close on the click that follows a swipe ending on the backdrop', () => {
    const onClose = vi.fn()
    render(<Harness onClose={onClose} />)
    const dialog = screen.getByRole('dialog')
    fireEvent.pointerDown(dialog, { clientX: 200, clientY: 50 })
    fireEvent.pointerUp(dialog, { clientX: 100, clientY: 50 })
    fireEvent.click(dialog)
    expect(onClose).not.toHaveBeenCalled()
    expect(screen.getByText('2 / 3')).toBeInTheDocument()
    // The next plain click closes again.
    fireEvent.click(dialog)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('ignores mostly vertical drags', () => {
    render(<Harness />)
    const dialog = screen.getByRole('dialog')
    fireEvent.pointerDown(dialog, { clientX: 200, clientY: 0 })
    fireEvent.pointerUp(dialog, { clientX: 150, clientY: 200 })
    expect(screen.getByText('1 / 3')).toBeInTheDocument()
  })

  it('traps Tab focus and locks body scroll', async () => {
    const user = userEvent.setup()
    const { unmount } = render(<Harness />)
    expect(document.body.style.overflow).toBe('hidden')
    const controls = [screen.getByLabelText('Önceki'), screen.getByLabelText('Sonraki'), screen.getByLabelText('Kapat')]
    const last = controls[controls.length - 1]
    const first = controls[0]
    last.focus()
    await user.tab()
    expect(document.activeElement).toBe(first)
    await user.tab({ shift: true })
    expect(document.activeElement).toBe(last)
    unmount()
    expect(document.body.style.overflow).toBe('')
  })
})

describe('Gallery trigger', () => {
  it('opens the lightbox from a tile and returns focus on close', async () => {
    const user = userEvent.setup()
    render(
      <Gallery
        items={[
          { id: 1, image: '/c1.jpg', full: '/h1.jpg', caption: 'Bir' },
          { id: 2, image: '/c2.jpg', full: '/h2.jpg', caption: 'İki' },
        ]}
      />,
    )
    const tile = screen.getByRole('button', { name: 'İki — büyütmek için tıklayın' })
    await user.click(tile)
    expect(screen.getByText('2 / 2')).toBeInTheDocument()
    expect(screen.getByRole('dialog').querySelector('img')).toHaveAttribute('src', '/h2.jpg')
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.activeElement).toBe(tile)
  })
})

describe('trigger focus (Safari does not focus clicked buttons)', () => {
  it('Gallery returns focus to the tile even when the click did not focus it', () => {
    render(<Gallery items={[{ id: 1, image: '/c1.jpg', caption: 'Bir' }]} />)
    const tile = screen.getByRole('button', { name: 'Bir — büyütmek için tıklayın' })
    fireEvent.click(tile)
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(document.activeElement).toBe(tile)
  })

  it('ImageLightbox returns focus to its trigger', () => {
    render(<ImageLightbox src="/a.jpg" alt="Afiş" />)
    const trigger = screen.getByRole('button', { name: 'Afiş — büyütmek için tıklayın' })
    fireEvent.click(trigger)
    fireEvent.click(screen.getByLabelText('Kapat'))
    expect(document.activeElement).toBe(trigger)
  })

  it('Gallery tile falls back to "Görseli büyüt" without a caption', () => {
    render(<Gallery items={[{ id: 1, image: '/c1.jpg', caption: '' }]} />)
    expect(screen.getByRole('button', { name: 'Görseli büyüt' })).toBeInTheDocument()
  })
})

describe('ImageLightbox', () => {
  it('opens and closes a single image, without counter or arrows', async () => {
    const user = userEvent.setup()
    render(<ImageLightbox src="/a.jpg" alt="Afiş" />)
    await user.click(screen.getByRole('button', { name: 'Afiş — büyütmek için tıklayın' }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.queryByLabelText('Sonraki')).toBeNull()
    await user.click(screen.getByLabelText('Kapat'))
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('paints the blur placeholder behind the inline image when blur is passed', () => {
    const { container } = render(<ImageLightbox src="/a.jpg" alt="Afiş" blur="data:image/webp;base64,AAAA" />)
    expect(container.querySelector('button > span')).toHaveStyle({ backgroundImage: 'url("data:image/webp;base64,AAAA")' })
  })
})

describe('gallery and lightbox names (label in name)', () => {
  it('a tile name starts with its visible chip text', () => {
    render(<Gallery items={[{ id: 1, image: '/c1.jpg', caption: 'Pide', category: 'event' }]} />)
    expect(screen.getByRole('button', { name: 'Etkinlik: Pide — büyütmek için tıklayın' })).toBeInTheDocument()
  })

  it('a tile with a chip but no caption still names the chip', () => {
    render(<Gallery items={[{ id: 1, image: '/c1.jpg', caption: '', tag: 'Yarışma' }]} />)
    expect(screen.getByRole('button', { name: 'Yarışma: görseli büyüt' })).toBeInTheDocument()
  })

  it('the lightbox dialog has a name even when the image has no alt text', () => {
    render(<Lightbox items={[{ src: '/1.jpg', alt: '' }]} index={0} onClose={() => {}} onIndexChange={() => {}} />)
    expect(screen.getByRole('dialog', { name: 'Görsel' })).toBeInTheDocument()
  })
})

describe('ImageLightbox sizes', () => {
  it('shows the small photo on the page and the full one in the dialog', async () => {
    render(<ImageLightbox src="/card.webp" full="/hero.webp" srcSet="/t.webp 400w, /card.webp 800w" sizes="92vw" alt="Afiş" />)
    const thumb = screen.getByRole('img', { name: 'Afiş' })
    expect(thumb).toHaveAttribute('src', '/card.webp')
    expect(thumb).toHaveAttribute('srcset', '/t.webp 400w, /card.webp 800w')
    await userEvent.click(screen.getByRole('button', { name: /büyütmek/ }))
    const shown = within(screen.getByRole('dialog')).getByRole('img', { name: 'Afiş' })
    expect(shown).toHaveAttribute('src', '/hero.webp')
    expect(shown).not.toHaveAttribute('srcset')
  })

  it('shows src in the dialog when there is no full image', async () => {
    render(<ImageLightbox src="/card.webp" alt="Afiş" />)
    await userEvent.click(screen.getByRole('button', { name: /büyütmek/ }))
    expect(within(screen.getByRole('dialog')).getByRole('img', { name: 'Afiş' })).toHaveAttribute('src', '/card.webp')
  })

  it('is lazy unless it is the priority image', () => {
    expect(render(<ImageLightbox src="/a.webp" alt="A" />).container.querySelector('img')).toHaveAttribute('loading', 'lazy')
    const first = render(<ImageLightbox src="/a.webp" alt="B" priority />).container.querySelector('img')!
    expect(first).toHaveAttribute('loading', 'eager')
    expect(first).toHaveAttribute('fetchpriority', 'high')
  })
})
