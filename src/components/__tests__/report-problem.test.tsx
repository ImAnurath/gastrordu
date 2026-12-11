import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, waitFor, cleanup } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ReportProblem, errorFingerprint } from '../ReportProblem'

const fetchMock = vi.fn()

beforeEach(() => {
  fetchMock.mockReset()
  fetchMock.mockResolvedValue({ ok: true, status: 204 })
  vi.stubGlobal('fetch', fetchMock)
  sessionStorage.clear()
  window.history.pushState({}, '', '/etkinlikler')
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

const bodyOf = (call: number) => JSON.parse(fetchMock.mock.calls[call][1].body)

describe('ReportProblem', () => {
  it('auto-posts a digest-less client error once, even after a re-render', async () => {
    const { rerender } = render(<ReportProblem />)
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1))
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('/next/hata-bildir')
    expect(init.method).toBe('POST')
    expect(init.keepalive).toBe(true)
    const body = bodyOf(0)
    expect(body).toMatchObject({ path: '/etkinlikler', kind: 'client' })
    expect(body.digest).toMatch(/^c-/)
    expect(screen.getByText(`Hata kodu: ${body.digest}`)).toBeTruthy()

    rerender(<ReportProblem />)
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('does not auto-post a second time in the same session after a remount', async () => {
    const first = render(<ReportProblem />)
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1))
    const digest = bodyOf(0).digest
    first.unmount()
    render(<ReportProblem />)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(screen.getByText(`Hata kodu: ${digest}`)).toBeTruthy()
  })

  it('auto-posts again for a different error on the same page, with a new code', async () => {
    const first = render(<ReportProblem fingerprint="aaa" />)
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1))
    first.unmount()
    render(<ReportProblem fingerprint="bbb" />)
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2))
    expect(bodyOf(1).digest).not.toBe(bodyOf(0).digest)
  })

  it('does not auto-post again for the same error on the same page', async () => {
    const first = render(<ReportProblem fingerprint="aaa" />)
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1))
    first.unmount()
    render(<ReportProblem fingerprint="aaa" />)
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('errorFingerprint is stable per error text and differs between errors', () => {
    expect(errorFingerprint(new TypeError('x is undefined'))).toBe(errorFingerprint(new TypeError('x is undefined')))
    expect(errorFingerprint(new TypeError('x is undefined'))).not.toBe(errorFingerprint(new TypeError('y is undefined')))
    expect(errorFingerprint('not an error')).toMatch(/^[0-9a-z]+$/)
  })

  it('does not auto-post when the error has a server digest, and shows the code', () => {
    render(<ReportProblem digest="abc123" />)
    expect(fetchMock).not.toHaveBeenCalled()
    expect(screen.getByText('Hata kodu: abc123')).toBeTruthy()
  })

  it('submits the note with digest and path, then thanks the visitor', async () => {
    const user = userEvent.setup()
    render(<ReportProblem digest="abc123" />)
    await user.click(screen.getByRole('button', { name: 'Sorunu bildir' }))
    const box = screen.getByLabelText('Ne yapmaya çalışıyordunuz? (isteğe bağlı)') as HTMLTextAreaElement
    expect(box.maxLength).toBe(1000)
    await user.type(box, 'Takvimi açıyordum')
    await user.click(screen.getByRole('button', { name: 'Gönder' }))
    expect(await screen.findByText('Teşekkürler, bildiriminiz bize ulaştı.')).toBeTruthy()
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock.mock.calls[0][1].keepalive).toBe(true)
    expect(bodyOf(0)).toEqual({ digest: 'abc123', path: '/etkinlikler', kind: 'server', note: 'Takvimi açıyordum' })
  })

  it('shows the failure text when the request fails', async () => {
    const user = userEvent.setup()
    render(<ReportProblem digest="abc123" />)
    fetchMock.mockRejectedValue(new Error('network'))
    await user.click(screen.getByRole('button', { name: 'Sorunu bildir' }))
    await user.click(screen.getByRole('button', { name: 'Gönder' }))
    expect(await screen.findByText('Bildirim gönderilemedi. Lütfen biraz sonra tekrar deneyin.')).toBeTruthy()
  })

  it('shows the failure text on a non-ok response', async () => {
    const user = userEvent.setup()
    render(<ReportProblem digest="abc123" />)
    fetchMock.mockResolvedValue({ ok: false, status: 403 })
    await user.click(screen.getByRole('button', { name: 'Sorunu bildir' }))
    await user.click(screen.getByRole('button', { name: 'Gönder' }))
    expect(await screen.findByText('Bildirim gönderilemedi. Lütfen biraz sonra tekrar deneyin.')).toBeTruthy()
  })

  it('still reports, and enables "Gönder", when sessionStorage is blocked', async () => {
    window.history.pushState({}, '', '/engelli-depolama')
    vi.spyOn(window.sessionStorage.__proto__, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    vi.spyOn(window.sessionStorage.__proto__, 'setItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    const user = userEvent.setup()
    render(<ReportProblem />)
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1))
    expect(bodyOf(0).digest).toMatch(/^c-/)
    await user.click(screen.getByRole('button', { name: 'Sorunu bildir' }))
    expect(screen.getByRole('button', { name: 'Gönder' })).toBeEnabled()
    vi.restoreAllMocks()
  })
})
