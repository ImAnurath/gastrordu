import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { BeforeLogin } from '../brand/BeforeLogin'
import { Icon } from '../brand/Icon'
import { Logo } from '../brand/Logo'

describe('admin brand', () => {
  it('Logo shows the logo image and the panel name', () => {
    render(<Logo />)
    const img = screen.getByRole('img', { name: 'GastroOrdu' })
    expect(img.getAttribute('src')).toBe('/logo.png')
    expect(screen.getByText('Yönetim Paneli')).toBeTruthy()
  })

  it('Icon is the logo at 24px', () => {
    render(<Icon />)
    const img = screen.getByRole('img', { name: 'GastroOrdu' })
    expect(img.getAttribute('width')).toBe('24')
  })

  it('BeforeLogin shows the exact welcome copy', () => {
    render(<BeforeLogin />)
    expect(
      screen.getByText("GastroOrdu yönetim paneline hoş geldiniz. Hesabınız yoksa Süper Yönetici'den isteyin."),
    ).toBeTruthy()
  })
})
