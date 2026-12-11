import { getSiteSettings } from '@/lib/cms'
import { toShell } from '@/lib/site'
import { renderOg } from '@/og/render'

export async function GET(request: Request): Promise<Response> {
  const { header } = toShell(await getSiteSettings())
  return renderOg(request, { title: header.siteName, siteName: header.siteName })
}
