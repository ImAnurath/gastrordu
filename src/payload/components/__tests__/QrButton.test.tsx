import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

const info = vi.hoisted(() => ({ current: {} as Record<string, unknown> }))
vi.mock('@payloadcms/ui', () => ({ useDocumentInfo: () => info.current }))

import { QrButton } from '../QrButton'

beforeAll(() => {
  // jsdom has no <dialog> methods
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute('open', '')
  }
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute('open')
  }
  URL.createObjectURL = vi.fn(() => 'blob:fake')
  URL.revokeObjectURL = vi.fn()
})

beforeEach(() => {
  vi.stubEnv('NEXT_PUBLIC_SERVER_URL', 'http://localhost:3002')
})
afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

describe('QrButton', () => {
  it('disables the button for a never-published document with a Turkish hint', () => {
    info.current = { id: 1, collectionSlug: 'events', hasPublishedDoc: false }
    render(<QrButton />)
    expect(screen.getByRole('button', { name: 'QR kod' })).toBeDisabled()
    expect(screen.getByText('QR kod için önce sayfayı yayınlayın.')).toBeInTheDocument()
  })

  const open = async () => {
    info.current = { id: 1, collectionSlug: 'events', hasPublishedDoc: true, data: { slug: 'taslak' } }
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ slug: 'yayinda' }) })
    vi.stubGlobal('fetch', fetchMock)
    render(<QrButton />)
    await userEvent.click(screen.getByRole('button', { name: 'QR kod' }))
    return fetchMock
  }

  it('encodes the published slug, not a newer draft slug', async () => {
    const fetchMock = await open()
    expect(await screen.findByText('http://localhost:3002/etkinlikler/yayinda')).toBeInTheDocument()
    expect(fetchMock.mock.calls[0][0]).toBe('/api/events/1?depth=0&draft=false')
  })

  it('offers SVG and PNG downloads with the right file names', async () => {
    await open()
    const svg = await screen.findByText('SVG indir (afiş için)', {}, { timeout: 3000 })
    expect(svg.closest('a')).toHaveAttribute('download', 'gastroordu-yayinda-qr.svg')
    await waitFor(() => expect(screen.getByText('PNG indir').closest('a')).toHaveAttribute('href', expect.stringMatching(/^data:image\/png/)))
    expect(screen.getByText('PNG indir').closest('a')).toHaveAttribute('download', 'gastroordu-yayinda-qr.png')
  })
})
