import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

vi.mock('next/navigation', () => ({ usePathname: () => '/etkinlikler/2026-gastro-ordu-festivali' }))

import { ExitPreviewForm } from '../ExitPreviewForm'

describe('ExitPreviewForm', () => {
  it('GETs the exit route with the current path so the editor stays on the page', () => {
    const { container } = render(<ExitPreviewForm />)
    const form = container.querySelector('form')!
    expect(form).toHaveAttribute('method', 'GET')
    expect(form).toHaveAttribute('action', '/next/exit-preview')
    expect(container.querySelector('input[type="hidden"][name="path"]')).toHaveValue('/etkinlikler/2026-gastro-ordu-festivali')
    expect(screen.getByRole('button', { name: 'Önizlemeden çık' })).toBeInTheDocument()
  })
})
