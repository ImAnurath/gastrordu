import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'
import { getPayloadClient } from '@/lib/cms'
import { isSafeRedirectPath } from '@/lib/preview'

/**
 * Entry point of the admin "Önizleme" button. Only a logged-in Payload user (the
 * admin session cookie is sent along) may turn on Next draft mode, which is what
 * lets the data layer read drafts. `path` must be a same-site path (no open redirect).
 */
export async function GET(request: Request): Promise<Response> {
  const path = new URL(request.url).searchParams.get('path')
  if (!isSafeRedirectPath(path)) {
    return new Response('Geçersiz önizleme adresi.', { status: 400 })
  }

  const payload = await getPayloadClient()
  const { user } = await payload.auth({ headers: request.headers })
  if (!user) {
    return new Response('Önizleme için yönetim paneline giriş yapmalısınız.', { status: 401 })
  }

  ;(await draftMode()).enable()
  redirect(path)
}
