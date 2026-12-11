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

describe('BlurImage server markup', () => {
  it('ships the image visible (no opacity-0) with the blur behind it, in a span', () => {
    const html = renderToStaticMarkup(<BlurImage src="/a.jpg" alt="A" blur="data:image/webp;base64,AAAA" />)
    expect(html).not.toContain('opacity-0')
    expect(html).toContain('data:image/webp;base64,AAAA')
    expect(html.startsWith('<span')).toBe(true)
  })
})
