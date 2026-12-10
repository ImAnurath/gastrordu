import { describe, expect, it } from 'vitest'
import { render } from '@testing-library/react'
import { RichText } from '../RichText'

const text = (t: string) => ({ type: 'text', text: t, version: 1, format: 0, detail: 0, mode: 'normal', style: '' })

const withLink = (url: string) => ({
  root: {
    type: 'root',
    version: 1,
    direction: 'ltr',
    format: '',
    indent: 0,
    children: [
      {
        type: 'paragraph',
        version: 1,
        direction: 'ltr',
        format: '',
        indent: 0,
        children: [
          {
            type: 'link',
            version: 3,
            direction: 'ltr',
            format: '',
            indent: 0,
            fields: { linkType: 'custom', url, newTab: false },
            children: [text('bağlantı')],
          },
        ],
      },
    ],
  },
})

const anchor = (url: string) => render(<RichText data={withLink(url)} />).container.querySelector('a')

describe('RichText links', () => {
  it('keeps site-relative paths', () => {
    expect(anchor('/etkinlikler')?.getAttribute('href')).toBe('/etkinlikler')
  })

  it('keeps https and mailto links', () => {
    expect(anchor('https://example.com/x')?.getAttribute('href')).toBe('https://example.com/x')
    expect(anchor('mailto:a@example.com')?.getAttribute('href')).toBe('mailto:a@example.com')
  })

  it('renders unsafe or protocol-relative links as plain text', () => {
    expect(anchor('javascript:alert(1)')).toBeNull()
    expect(anchor('//evil.example')).toBeNull()
  })
})
