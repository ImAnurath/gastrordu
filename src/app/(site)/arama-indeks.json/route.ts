import { NextResponse } from 'next/server'
import { listSearchEntries } from '@/lib/cms'
import type { SearchEntry } from '@/lib/search'

// The list /arama searches in the browser. Published news and events only, so it holds
// nothing visitors cannot already read. Publishes revalidate it at once.
export const revalidate = 3600

export async function GET() {
  let entries: SearchEntry[] = []
  try {
    entries = await listSearchEntries()
  } catch (err) {
    // At runtime, throw: Next keeps serving the last good copy and retries on the next
    // request (an empty list would be cached for the full hour).
    if (process.env.NEXT_PHASE !== 'phase-production-build') throw err
    console.error('[search-index] entries unavailable:', err instanceof Error ? err.message : err)
  }
  return NextResponse.json({ entries })
}
