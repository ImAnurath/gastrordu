import { ListObjectsV2Command } from '@aws-sdk/client-s3'

/** The keys an environment file must hold for the refresh. */
export type RefreshEnv = {
  DATABASE_URL: string
  DATABASE_URL_UNPOOLED: string
  PAYLOAD_SECRET: string
  NEXT_PUBLIC_SERVER_URL: string
  R2_BUCKET: string
  R2_ENDPOINT: string
  R2_ACCESS_KEY_ID: string
  R2_SECRET_ACCESS_KEY: string
  R2_PUBLIC_URL: string
}

export const STAGING_SITE_URL = 'https://staging.gastroordu.com.tr'

export const REQUIRED_LIVE: (keyof RefreshEnv)[] = [
  'DATABASE_URL',
  'R2_BUCKET',
  'R2_ENDPOINT',
  'R2_ACCESS_KEY_ID',
  'R2_SECRET_ACCESS_KEY',
  'R2_PUBLIC_URL',
  'NEXT_PUBLIC_SERVER_URL',
]

export const REQUIRED_STAGING: (keyof RefreshEnv)[] = [
  'DATABASE_URL',
  'DATABASE_URL_UNPOOLED',
  'PAYLOAD_SECRET',
  'NEXT_PUBLIC_SERVER_URL',
  'R2_BUCKET',
  'R2_ENDPOINT',
  'R2_ACCESS_KEY_ID',
  'R2_SECRET_ACCESS_KEY',
  'R2_PUBLIC_URL',
]

/** Minimal .env reader: `KEY=value` lines, `#` comments, optional surrounding quotes. */
export function parseEnvFile(text: string): Record<string, string> {
  const out: Record<string, string> = {}
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim()
    if (!line || line.startsWith('#')) continue
    const eq = line.indexOf('=')
    if (eq < 1) continue
    let value = line.slice(eq + 1).trim()
    if (value.length >= 2 && (value[0] === '"' || value[0] === "'") && value.at(-1) === value[0]) {
      value = value.slice(1, -1)
    }
    out[line.slice(0, eq).trim()] = value
  }
  return out
}

/** Neon host without the `-pooler` suffix, so pooled and direct strings of one endpoint compare equal. */
export function dbHost(url: string): string {
  const host = new URL(url).hostname.toLowerCase()
  const [first, ...rest] = host.split('.')
  return [first.replace(/-pooler$/, ''), ...rest].join('.')
}

const sameUrl = (a: string, b: string) => a.replace(/\/+$/, '').toLowerCase() === b.replace(/\/+$/, '').toLowerCase()

/**
 * Refuses any staging setting that points at live. Messages name keys only, never values.
 */
export function checkRefreshTargets(
  live: Record<string, string>,
  staging: Record<string, string>,
): { ok: true; live: RefreshEnv; staging: RefreshEnv } | { ok: false; problems: string[] } {
  const problems: string[] = []
  for (const k of REQUIRED_LIVE) if (!live[k]) problems.push(`Live file is missing ${k}.`)
  for (const k of REQUIRED_STAGING) if (!staging[k]) problems.push(`Staging file is missing ${k}.`)
  if (problems.length) return { ok: false, problems }

  const hostOf = (key: string, url: string) => {
    try {
      return dbHost(url)
    } catch {
      problems.push(`${key} is not a valid connection string.`)
      return null
    }
  }
  const liveHost = hostOf('Live DATABASE_URL', live.DATABASE_URL)
  for (const k of ['DATABASE_URL', 'DATABASE_URL_UNPOOLED'] as const) {
    const h = hostOf(`Staging ${k}`, staging[k])
    if (liveHost && h === liveHost) problems.push(`Staging ${k} points at the live database.`)
  }
  if (staging.R2_BUCKET === live.R2_BUCKET) problems.push('Staging R2_BUCKET is the live bucket.')
  if (sameUrl(staging.R2_PUBLIC_URL, live.R2_PUBLIC_URL)) problems.push('Staging R2_PUBLIC_URL is the live photo address.')
  if (sameUrl(staging.NEXT_PUBLIC_SERVER_URL, live.NEXT_PUBLIC_SERVER_URL)) {
    problems.push('Staging NEXT_PUBLIC_SERVER_URL is the live site address.')
  }
  if (live.PAYLOAD_SECRET && staging.PAYLOAD_SECRET === live.PAYLOAD_SECRET) {
    problems.push('Staging PAYLOAD_SECRET is the live secret.')
  }
  if (!sameUrl(staging.NEXT_PUBLIC_SERVER_URL, STAGING_SITE_URL)) {
    problems.push(`Staging NEXT_PUBLIC_SERVER_URL must be ${STAGING_SITE_URL}.`)
  }
  if (problems.length) return { ok: false, problems }
  return { ok: true, live: live as RefreshEnv, staging: staging as RefreshEnv }
}

export type ObjectInfo = { key: string; etag: string }

/** Which objects to copy live → staging, which to delete from staging, how many already match. */
export function planSync(
  live: ObjectInfo[],
  staging: ObjectInfo[],
): { copy: string[]; remove: string[]; same: number } {
  const stagingEtags = new Map(staging.map((o) => [o.key, o.etag]))
  const liveKeys = new Set(live.map((o) => o.key))
  const copy: string[] = []
  let same = 0
  for (const o of live) {
    if (stagingEtags.get(o.key) === o.etag) same++
    else copy.push(o.key)
  }
  const remove = staging.filter((o) => !liveKeys.has(o.key)).map((o) => o.key)
  return { copy, remove, same }
}

type ListPage = {
  Contents?: { Key?: string; ETag?: string }[]
  IsTruncated?: boolean
  NextContinuationToken?: string
}

/** Every object in the bucket, across all pages (1000 per page). */
export async function listAllObjects(
  s3: { send(cmd: ListObjectsV2Command): Promise<ListPage> },
  bucket: string,
): Promise<ObjectInfo[]> {
  const out: ObjectInfo[] = []
  let token: string | undefined
  do {
    const page = await s3.send(new ListObjectsV2Command({ Bucket: bucket, ContinuationToken: token }))
    for (const o of page.Contents ?? []) {
      if (o.Key) out.push({ key: o.Key, etag: o.ETag ?? '' })
    }
    token = page.IsTruncated ? page.NextContinuationToken : undefined
  } while (token)
  return out
}
