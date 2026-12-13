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

describe('BlurImage sizing and priority', () => {
  it('passes srcset, sizes and the intrinsic size to the image', () => {
    const { container } = render(<BlurImage src="/a.webp" alt="A" srcSet="/t.webp 400w, /a.webp 800w" sizes="92vw" width={4000} height={3000} />)
    const img = container.querySelector('img')!
    expect(img).toHaveAttribute('srcset', '/t.webp 400w, /a.webp 800w')
    expect(img).toHaveAttribute('sizes', '92vw')
    expect(img).toHaveAttribute('width', '4000')
    expect(img).toHaveAttribute('height', '3000')
  })

  it('writes no empty attributes when they are not given', () => {
    const html = renderToStaticMarkup(<BlurImage src="/a.webp" alt="A" />)
    expect(html).not.toMatch(/srcset|sizes=|width=|height=|null|undefined/i)
  })

  it('is lazy by default and eager with high fetch priority when it is the priority image', () => {
    const lazy = render(<BlurImage src="/a.jpg" alt="A" />).container.querySelector('img')!
    expect(lazy).toHaveAttribute('loading', 'lazy')
    expect(lazy).not.toHaveAttribute('fetchpriority')
    const first = render(<BlurImage src="/a.jpg" alt="A" priority />).container.querySelector('img')!
    expect(first).toHaveAttribute('loading', 'eager')
    expect(first).toHaveAttribute('fetchpriority', 'high')
  })
})
