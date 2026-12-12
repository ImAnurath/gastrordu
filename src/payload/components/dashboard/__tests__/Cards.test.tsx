import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { DraftsCard } from '../Cards'
import type { DraftItem } from '../queries'

const NOW = new Date('2027-03-10T12:00:00.000Z')
const draft = (extra: Partial<DraftItem>): DraftItem => ({
  collection: 'news',
  id: 1,
  title: 'Şenlik',
  updatedAt: '2027-03-10T10:00:00.000Z',
  editor: 'Ayşe',
  ...extra,
})

describe('DraftsCard', () => {
  it('shows type, title, who last edited and when', () => {
    render(<DraftsCard state={{ ok: true, data: [draft({})] }} now={NOW} />)
    const link = screen.getByRole('link')
    expect(link).toHaveAttribute('href', '/admin/collections/news/1')
    expect(link).toHaveTextContent('Şenlik')
    expect(link).toHaveTextContent('Haber · Ayşe · 2 saat önce')
  })

  it('says "Bilinmeyen kullanıcı" when the editor is not known', () => {
    render(<DraftsCard state={{ ok: true, data: [draft({ editor: null })] }} now={NOW} />)
    expect(screen.getByRole('link')).toHaveTextContent('Haber · Bilinmeyen kullanıcı · 2 saat önce')
  })
})
