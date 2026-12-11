import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import ErrorPage from '../error'

describe('(site) error boundary', () => {
  it('shows Turkish copy, a retry button and a home link, without leaking the message', () => {
    const retry = vi.fn()
    const error = Object.assign(new Error('DB password=hunter2 failed'), { digest: 'abc123' })
    vi.spyOn(console, 'error').mockImplementation(() => {})
    render(<ErrorPage error={error} retry={retry} reset={vi.fn()} />)

    expect(screen.getByRole('heading', { name: /Bir sorun oluştu/ })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Tekrar dene' }))
    expect(retry).toHaveBeenCalled()
    expect(screen.getByRole('link', { name: /Ana sayfaya dön/ })).toHaveAttribute('href', '/')
    expect(screen.getByText('Sitemiz şu an yanıt vermiyor olabilir. Lütfen birkaç dakika sonra tekrar deneyin.')).toBeInTheDocument()
    expect(screen.getByText(/abc123/)).toBeInTheDocument()
    expect(screen.queryByText(/hunter2/)).toBeNull()
  })

  it('tolerates a non-Error thrown value', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    render(<ErrorPage error={'boom'} retry={vi.fn()} reset={vi.fn()} />)
    expect(screen.getByRole('button', { name: 'Tekrar dene' })).toBeInTheDocument()
  })
})
