import { getEventBySlug, getNewsBySlug, getPageBySlug, getSiteSettings } from '@/lib/cms'
import { formatDateRangeTR, formatDateTR } from '@/lib/format'
import { toShell } from '@/lib/site'
import { renderOg } from '@/og/render'

type Ctx = { params: Promise<{ kind: string; slug: string }> }

// Published content only (`draft: false`): a draft title never reaches a public image.
async function lookup(kind: string, slug: string): Promise<{ title: string; meta?: string } | null> {
  if (kind === 'etkinlik') {
    const e = await getEventBySlug(slug, { draft: false })
    return e && { title: e.title, meta: [formatDateRangeTR(e.startDate, e.endDate), e.venue].filter(Boolean).join(' · ') }
  }
  if (kind === 'haber') {
    const n = await getNewsBySlug(slug, { draft: false })
    return n && { title: n.title, meta: formatDateTR(n.date) }
  }
  if (kind === 'sayfa') {
    const p = await getPageBySlug(slug, { draft: false })
    return p && { title: p.title }
  }
  return null
}

export async function GET(request: Request, { params }: Ctx): Promise<Response> {
  const { kind, slug } = await params
  const doc = await lookup(kind, slug)
  if (!doc) return new Response('Bulunamadı', { status: 404 })
  const { header } = toShell(await getSiteSettings())
  return renderOg(request, { ...doc, meta: doc.meta || undefined, siteName: header.siteName })
}
