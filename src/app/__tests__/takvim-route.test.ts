import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Event } from '@/payload-types'

const cms = vi.hoisted(() => ({ getEventBySlug: vi.fn(), findRedirect: vi.fn() }))
vi.mock('@/lib/cms', () => cms)

import { GET } from '../(site)/etkinlikler/[slug]/takvim.ics/route'

const call = (slug: string) =>
  GET(new Request(`http://localhost/etkinlikler/${slug}/takvim.ics`), { params: Promise.resolve({ slug }) })

afterEach(() => vi.unstubAllEnvs())

describe('/etkinlikler/[slug]/takvim.ics', () => {
  it('serves the whole program of a published event as a calendar', async () => {
    vi.stubEnv('NEXT_PUBLIC_SERVER_URL', 'https://gastroordu.com')
    cms.getEventBySlug.mockResolvedValue({
      id: 1,
      slug: 'ordu-2026',
      title: 'Gastro Ordu 2026',
      venue: 'Boztepe',
      program: [
        { id: 'p1', date: '2026-07-18T00:00:00.000Z', time: '10:00', title: 'Açılış' },
        { id: 'p2', date: '2026-07-18T00:00:00.000Z', time: '12:00', title: 'Pide yarışması' },
      ],
    } as unknown as Event)

    const res = await call('ordu-2026')
    expect(cms.getEventBySlug).toHaveBeenCalledWith('ordu-2026')
    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toBe('text/calendar; charset=utf-8')
    const body = await res.text()
    expect(body.match(/BEGIN:VEVENT/g)).toHaveLength(2)
    expect(body).toContain('SUMMARY:Açılış')
    expect(body).toContain('LOCATION:Boztepe')
    expect(body).toContain('URL:https://gastroordu.com/etkinlikler/ordu-2026')
  })

  it('returns 404 for an unknown slug', async () => {
    cms.getEventBySlug.mockResolvedValue(null)
    const res = await call('yok')
    expect(res.status).toBe(404)
  })

  it('follows a slug redirect to the renamed event\'s calendar', async () => {
    cms.getEventBySlug.mockResolvedValue(null)
    cms.findRedirect.mockResolvedValue('/etkinlikler/yeni-ad')
    const res = await call('eski-ad')
    expect(cms.findRedirect).toHaveBeenCalledWith('/etkinlikler/eski-ad')
    expect(res.status).toBe(308)
    expect(res.headers.get('location')).toBe('/etkinlikler/yeni-ad/takvim.ics')
  })

  it('drops a #fragment or ?query from a hand-made redirect target', async () => {
    cms.getEventBySlug.mockResolvedValue(null)
    cms.findRedirect.mockResolvedValue('/etkinlikler/yeni-ad#program')
    const res = await call('eski-ad')
    expect(res.headers.get('location')).toBe('/etkinlikler/yeni-ad/takvim.ics')
  })

  it('returns 404 when the redirect leads somewhere that is not an event', async () => {
    cms.getEventBySlug.mockResolvedValue(null)
    cms.findRedirect.mockResolvedValue('/hakkimizda')
    expect((await call('eski-ad')).status).toBe(404)
  })

  it('answers 503 when the database cannot be reached', async () => {
    cms.getEventBySlug.mockRejectedValue(new Error('ECONNREFUSED'))
    const res = await call('ordu-2026')
    expect(res.status).toBe(503)
    expect(res.headers.get('retry-after')).toBeTruthy()
  })
})
