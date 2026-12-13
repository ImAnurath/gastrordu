import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { render } from '@testing-library/react'
import { BlurImage } from '../BlurImage'

describe('BlurImage', () => {
  it('paints the blurred placeholder behind the image when blur is set', () => {
    const { container } = render(<BlurImage src="/a.jpg" alt="A" blur="data:image/webp;base64,AAAA" />)
    const wrapper = container.firstElementChild as HTMLElement
    expect(wrapper.style.backgroundImage).toContain('data:image/webp;base64,AAAA')
    expect(container.querySelector('img')).toHaveAttribute('alt', 'A')
  })

  it('has no background without blur', () => {
    const { container } = render(<BlurImage src="/a.jpg" alt="A" />)
    expect((container.firstElementChild as HTMLElement).style.backgroundImage).toBe('')
  })
})

describe('BlurImage position', () => {
  it('crops the photo and the blur around the same point', () => {
    const { container } = render(<BlurImage src="/a.jpg" alt="A" blur="data:image/webp;base64,AAAA" position="30% 70%" />)
    expect(container.querySelector('img')?.style.objectPosition).toBe('30% 70%')
    expect((container.firstElementChild as HTMLElement).style.backgroundPosition).toBe('30% 70%')
  })

  it('has no object-position by default, and the blur stays centred', () => {
    const { container } = render(<BlurImage src="/a.jpg" alt="A" blur="data:image/webp;base64,AAAA" />)
    expect(container.querySelector('img')?.getAttribute('style')).toBeNull()
    expect((container.firstElementChild as HTMLElement).style.backgroundPosition).toMatch(/^center/)
  })
})

describe('BlurImage server markup', () => {
  it('ships the image visible (no opacity-0) with the blur behind it, in a span', () => {
    const html = renderToStaticMarkup(<BlurImage src="/a.jpg" alt="A" blur="data:image/webp;base64,AAAA" />)
    expect(html).not.toContain('opacity-0')
    expect(html).toContain('data:image/webp;base64,AAAA')
    expect(html.startsWith('<span')).toBe(true)
  })
})

describe('BlurImage real blur', () => {
  it('blurs the placeholder with CSS (a pseudo-element inherits the tiny image), not just upscales it', () => {
    const html = renderToStaticMarkup(<BlurImage src="/a.jpg" alt="A" blur="data:image/webp;base64,AAAA" />)
    expect(html).toContain('before:[background:inherit]')
    expect(html).toMatch(/before:blur-/)
    expect(html).toContain('overflow-hidden')
    // The image sits above the blurred layer.
    expect(renderToStaticMarkup(<BlurImage src="/a.jpg" alt="A" blur="x" imgClassName="h-full" />)).toMatch(/<img[^>]*class="[^"]*relative/)
  })

  it('adds no blur layer without a placeholder', () => {
    expect(renderToStaticMarkup(<BlurImage src="/a.jpg" alt="A" />)).not.toContain('before:')
  })
})
