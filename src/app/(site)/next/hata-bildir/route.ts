import { getPayloadClient } from '@/lib/cms'
import { sanitizeReport } from '@/lib/error-reports'
import { recordErrorReport } from '@/lib/record-error-report'

export const runtime = 'nodejs'

const MAX_BODY_BYTES = 4 * 1024

const empty = (status: number) => new Response(null, { status })

const originOf = (url: string | undefined): string | null => {
  if (!url) return null
  try {
    return new URL(url).origin
  } catch {
    return null
  }
}

/** The configured site origin (if it parses) and the origin this request was sent to. */
const allowedOrigins = (request: Request): string[] =>
  [originOf(process.env.NEXT_PUBLIC_SERVER_URL), originOf(request.url)].filter((o): o is string => !!o)

/**
 * Intake for the error pages' "Sorunu bildir" (spec §1c): `{ digest, path, kind, note? }`.
 * Same-origin only, small bodies only, empty responses. The user agent comes from the
 * request header; the client can never set `message`. No IP address is read or stored.
 */
export async function POST(request: Request): Promise<Response> {
  const origin = request.headers.get('origin')
  if (!origin || !allowedOrigins(request).includes(origin)) return empty(403)

  if (Number(request.headers.get('content-length') ?? 0) > MAX_BODY_BYTES) return empty(400)
  const raw = await request.text()
  if (new TextEncoder().encode(raw).byteLength > MAX_BODY_BYTES) return empty(400)

  let body: unknown
  try {
    body = JSON.parse(raw)
  } catch {
    return empty(400)
  }
  const fields = body && typeof body === 'object' ? (body as Record<string, unknown>) : {}
  const input = sanitizeReport(
    {
      digest: fields.digest,
      path: fields.path,
      kind: fields.kind,
      note: fields.note,
      userAgent: request.headers.get('user-agent'),
    },
    origin,
  )
  if (!input) return empty(400)

  try {
    await recordErrorReport(await getPayloadClient(), input)
  } catch (err) {
    // recordErrorReport never throws; this only catches Payload failing to start.
    console.error('[hata-bildirimi] Payload kullanılamıyor:', err)
  }
  return empty(204)
}
