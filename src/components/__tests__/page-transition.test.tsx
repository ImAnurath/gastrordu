import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

const seen = vi.hoisted(() => [] as Record<string, unknown>[])

describe('without ViewTransition (react 19.2)', () => {
  it('PageTransition and CoverTransition render their children as they are', async () => {
    const { PageTransition, CoverTransition } = await import('../PageTransition')
    const { container } = render(
      <PageTransition>
        <CoverTransition name="x">
          <p>Merhaba</p>
        </CoverTransition>
      </PageTransition>,
    )
    expect(screen.getByText('Merhaba')).toBeInTheDocument()
    expect(container.innerHTML).toBe('<p>Merhaba</p>')
  })
})

describe('with ViewTransition (the copy Next bundles)', () => {
  beforeEach(() => {
    seen.length = 0
    vi.resetModules()
    vi.doMock('react', async (importOriginal) => ({
      ...(await importOriginal<typeof import('react')>()),
      ViewTransition: ({ children, ...props }: { children: React.ReactNode }) => {
        seen.push(props)
        return children
      },
    }))
  })

  it('PageTransition animates one wrapper div with the page-enter and page-exit classes', async () => {
    const { PageTransition } = await import('../PageTransition')
    const { container } = render(
      <PageTransition>
        <p>A</p>
        <p>B</p>
      </PageTransition>,
    )
    expect(seen).toEqual([{ enter: 'page-enter', exit: 'page-exit', default: 'none' }])
    expect(container.innerHTML).toBe('<div><p>A</p><p>B</p></div>')
  })

  it('CoverTransition names the photo and morphs it', async () => {
    const { CoverTransition } = await import('../PageTransition')
    render(
      <CoverTransition name="news-cover-3">
        <p>x</p>
      </CoverTransition>,
    )
    expect(seen).toEqual([{ name: 'news-cover-3', share: 'cover-morph', default: 'none' }])
  })

  it('CoverTransition without a name renders no ViewTransition', async () => {
    const { CoverTransition } = await import('../PageTransition')
    const { container } = render(
      <CoverTransition>
        <p>x</p>
      </CoverTransition>,
    )
    expect(seen).toEqual([])
    expect(container.innerHTML).toBe('<p>x</p>')
  })
})
