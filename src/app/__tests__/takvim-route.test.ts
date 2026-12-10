import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Event } from '@/payload-types'

const cms = vi.hoisted(() => ({ getEventBySlug: vi.fn() }))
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
})
