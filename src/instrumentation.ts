import type { Instrumentation } from 'next'

/**
 * Records server errors of public pages as "Hata bildirimleri" (spec §1c).
 * Lives in `src/` because the app uses a `src` folder (Next docs, instrumentation.js).
 *
 * Digest matching: for errors thrown while rendering (Server Components and SSR), Next's
 * error handler (`next/dist/server/app-render/create-error-handler.js`) stamps
 * `err.digest` (a hash of message + stack, or the digest React already gave it) on the
 * error, then passes that same error object to `onRequestError`, and returns the same
 * value to React, which serialises it as `error.digest` for the `error.tsx` boundary.
 * So `err.digest` here equals the digest the visitor sees, and a note posted from the
 * error page (`/next/hata-bildir`) attaches to this row via `digest + path`.
 * Route handler / action errors may carry no digest: they reach no error boundary, so
 * there is nothing to match and they are skipped.
 */
export const onRequestError: Instrumentation.onRequestError = async (err, request) => {
  try {
    if (process.env.NEXT_RUNTIME !== 'nodejs') return
    if (/^\/(admin|api)(\/|\?|$)/.test(request.path)) return

    const digest =
      typeof err === 'object' && err !== null && 'digest' in err && err.digest ? String(err.digest) : undefined
    if (!digest) return
    const ua = request.headers['user-agent']

    const { sanitizeReport } = await import('@/lib/error-reports')
    // `request.path` is server-provided and relative (it may carry a query); the base
    // origin only serves to parse it.
    const input = sanitizeReport(
      {
        digest,
        path: request.path,
        kind: 'server',
        message: err instanceof Error ? err.message : String(err),
        userAgent: Array.isArray(ua) ? ua[0] : ua,
      },
      'http://localhost',
    )
    if (!input) return

    const [{ getPayload }, { default: config }, { recordErrorReport }] = await Promise.all([
      import('payload'),
      import('@payload-config'),
      import('@/lib/record-error-report'),
    ])
    await recordErrorReport(await getPayload({ config }), input)
  } catch (error) {
    // Best effort, e.g. the database itself is down: never turn one failure into two.
    console.error('[hata-bildirimi] Sunucu hatası kaydedilemedi:', error)
  }
}
