import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'
import { isSafeRedirectPath } from '@/lib/preview'

/** Ends the preview session and returns to `path` (same-site only) or the home page. */
export async function GET(request: Request): Promise<Response> {
  const path = new URL(request.url).searchParams.get('path')
  ;(await draftMode()).disable()
  redirect(isSafeRedirectPath(path) ? path : '/')
}
