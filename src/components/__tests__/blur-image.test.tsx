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
