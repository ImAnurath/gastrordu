import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Footer } from '../Footer'
import type { FooterData } from '@/lib/site'

const data: FooterData = {
  siteName: 'Ordu Gastronomi Festivali',
  about: 'Ordu lezzetlerini tanıtıyoruz.',
  quickLinks: [
    { label: 'Anasayfa', href: '/' },
    { label: 'Etkinlikler', href: '/etkinlikler' },
  ],
  socials: [{ label: 'Instagram', href: 'https://instagram.com/x' }],
  contact: { address: 'Tayfun Gürsoy Parkı', phone: '0452 223 12 12', email: 'iktm52@ktb.gov.tr', web: null },
  sponsors: [{ tier: 'Ana Sponsor', names: ['YEDAŞ'] }],
}

describe('Footer', () => {
  it('renders about, quick links, contact and sponsors from site settings', () => {
    render(<Footer {...data} />)
    expect(screen.getByText('Ordu lezzetlerini tanıtıyoruz.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Etkinlikler' })).toHaveAttribute('href', '/etkinlikler')
    expect(screen.getByRole('link', { name: 'iktm52@ktb.gov.tr' })).toHaveAttribute('href', 'mailto:iktm52@ktb.gov.tr')
    expect(screen.getByRole('link', { name: '0452 223 12 12' })).toHaveAttribute('href', 'tel:04522231212')
    expect(screen.getByRole('link', { name: 'Instagram' })).toHaveAttribute('href', 'https://instagram.com/x')
    expect(screen.getByText(/Ana Sponsor: YEDAŞ/)).toBeInTheDocument()
  })

  it('omits empty sections', () => {
    render(<Footer {...data} about={null} quickLinks={[]} sponsors={[]} contact={{ address: null, phone: null, email: null, web: null }} />)
    expect(screen.queryByText('Hızlı Linkler')).toBeNull()
    expect(screen.queryByText('Sponsor')).toBeNull()
    expect(screen.queryByText('İletişim')).toBeNull()
  })
})
