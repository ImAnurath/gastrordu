import { describe, expect, it } from 'vitest'
import {
  checkRefreshTargets,
  dbHost,
  listAllObjects,
  parseEnvFile,
  planSync,
} from '../staging/refresh-lib'

const live = {
  DATABASE_URL: 'postgresql://u:livepw@ep-live-111-pooler.c-10.eu-central-1.aws.neon.tech/neondb?sslmode=require',
  DATABASE_URL_UNPOOLED: 'postgresql://u:livepw@ep-live-111.c-10.eu-central-1.aws.neon.tech/neondb?sslmode=require',
  PAYLOAD_SECRET: 'live-secret-value',
  NEXT_PUBLIC_SERVER_URL: 'https://gastroordu.com.tr',
  R2_BUCKET: 'gastrordu-media',
  R2_ENDPOINT: 'https://acc.r2.cloudflarestorage.com',
  R2_ACCESS_KEY_ID: 'live-key-id',
  R2_SECRET_ACCESS_KEY: 'live-key-secret',
  R2_PUBLIC_URL: 'https://media.gastroordu.com.tr',
}

const staging = {
  DATABASE_URL: 'postgresql://u:stagepw@ep-stage-222-pooler.c-10.eu-central-1.aws.neon.tech/neondb?sslmode=require',
  DATABASE_URL_UNPOOLED: 'postgresql://u:stagepw@ep-stage-222.c-10.eu-central-1.aws.neon.tech/neondb?sslmode=require',
  PAYLOAD_SECRET: 'staging-secret-value',
  NEXT_PUBLIC_SERVER_URL: 'https://staging.gastroordu.com.tr',
  R2_BUCKET: 'gastrordu-media-staging',
  R2_ENDPOINT: 'https://acc.r2.cloudflarestorage.com',
  R2_ACCESS_KEY_ID: 'stage-key-id',
  R2_SECRET_ACCESS_KEY: 'stage-key-secret',
  R2_PUBLIC_URL: 'https://media-staging.gastroordu.com.tr',
}

const problemsFor = (stagingOverride: Record<string, string>) => {
  const r = checkRefreshTargets(live, { ...staging, ...stagingOverride })
  return r.ok ? [] : r.problems
}

describe('parseEnvFile', () => {
  it('trims, unquotes, skips comments and splits on the first =', () => {
    expect(parseEnvFile('A= x\r\nB="y"\n# c\n\nC=a=b')).toEqual({ A: 'x', B: 'y', C: 'a=b' })
  })
})

describe('dbHost', () => {
  it('gives the same host for the pooled and direct string of one endpoint', () => {
    const pooled = 'postgresql://u:p@ep-cool-bonus-bhzz83em-pooler.c-10.eu-central-1.aws.neon.tech/neondb'
    const direct = 'postgresql://u:p@ep-cool-bonus-bhzz83em.c-10.eu-central-1.aws.neon.tech/neondb'
    expect(dbHost(pooled)).toBe(dbHost(direct))
  })
})

describe('checkRefreshTargets', () => {
  it('accepts two fully separate environments', () => {
    const r = checkRefreshTargets(live, staging)
    expect(r.ok).toBe(true)
  })

  it('refuses a staging pooled string on the live endpoint', () => {
    expect(problemsFor({ DATABASE_URL: live.DATABASE_URL })).toHaveLength(1)
  })

  it('refuses a staging direct string on the live endpoint', () => {
    expect(problemsFor({ DATABASE_URL_UNPOOLED: live.DATABASE_URL_UNPOOLED })).toHaveLength(1)
  })

  it('refuses the live bucket', () => {
    expect(problemsFor({ R2_BUCKET: live.R2_BUCKET })).toHaveLength(1)
  })

  it('refuses the live public photo address', () => {
    expect(problemsFor({ R2_PUBLIC_URL: live.R2_PUBLIC_URL })).toHaveLength(1)
  })

  it('refuses the live site address', () => {
    // Also not the expected staging address, so both rules fire.
    expect(problemsFor({ NEXT_PUBLIC_SERVER_URL: live.NEXT_PUBLIC_SERVER_URL }).length).toBeGreaterThanOrEqual(1)
  })

  it('refuses the live secret', () => {
    expect(problemsFor({ PAYLOAD_SECRET: live.PAYLOAD_SECRET })).toHaveLength(1)
  })

  it('refuses a staging site address other than staging.gastroordu.com.tr', () => {
    expect(problemsFor({ NEXT_PUBLIC_SERVER_URL: 'https://example.com' })).toHaveLength(1)
  })

  it('names missing keys without printing any value', () => {
    const partial: Record<string, string> = { ...staging }
    delete partial.R2_SECRET_ACCESS_KEY
    const r = checkRefreshTargets(live, partial)
    expect(r.ok).toBe(false)
    const text = r.ok ? '' : r.problems.join('\n')
    expect(text).toContain('R2_SECRET_ACCESS_KEY')
    for (const v of [...Object.values(live), ...Object.values(staging)]) {
      expect(text).not.toContain(v)
    }
  })
})

describe('planSync', () => {
  it('copies missing and changed objects and removes extras', () => {
    const plan = planSync(
      [
        { key: 'a', etag: '1' },
        { key: 'b', etag: '2' },
        { key: 'c', etag: '3' },
      ],
      [
        { key: 'b', etag: '2' },
        { key: 'c', etag: '9' },
        { key: 'd', etag: '4' },
      ],
    )
    expect(plan).toEqual({ copy: ['a', 'c'], remove: ['d'], same: 1 })
  })
})

describe('listAllObjects', () => {
  it('follows continuation tokens across pages', async () => {
    const calls: unknown[] = []
    const pages = [
      { Contents: [{ Key: 'a', ETag: '"1"' }, { Key: 'b', ETag: '"2"' }], IsTruncated: true, NextContinuationToken: 'tok' },
      { Contents: [{ Key: 'c', ETag: '"3"' }], IsTruncated: false },
    ]
    const s3 = {
      send: async (cmd: unknown) => {
        calls.push(cmd)
        return pages[calls.length - 1]
      },
    }
    const objects = await listAllObjects(s3, 'bucket')
    expect(objects.map((o) => o.key)).toEqual(['a', 'b', 'c'])
    const second = calls[1] as { input: { ContinuationToken?: string; Bucket: string } }
    expect(second.input.ContinuationToken).toBe('tok')
    expect(second.input.Bucket).toBe('bucket')
  })
})
