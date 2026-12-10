import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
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
    expect(container.querySelector('button > div')).toHaveStyle({ backgroundImage: 'url("data:image/webp;base64,AAAA")' })
  })
})
