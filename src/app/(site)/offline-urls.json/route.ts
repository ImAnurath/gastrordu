import { NextResponse } from 'next/server'
import { listEvents } from '@/lib/cms'
import { offlineUrls } from '@/lib/offline-urls'

// The list the offline worker reads to save pages ahead. Public paths only.
export const revalidate = 3600

export async function GET() {
  try {
    const upcoming = await listEvents({ mode: 'upcoming', limit: 1 })
    return NextResponse.json({ urls: offlineUrls(upcoming), festival: upcoming[0]?.slug ?? null })
  } catch (err) {
    console.error('[offline-urls] events unavailable:', err instanceof Error ? err.message : err)
    return NextResponse.json({ urls: ['/'], festival: null })
  }
}
