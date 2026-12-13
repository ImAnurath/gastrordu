// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs'
import { afterEach, describe, expect, it, vi } from 'vitest'

const R2 = {
  R2_BUCKET: 'bucket',
  R2_ENDPOINT: 'http://127.0.0.1:9',
  R2_ACCESS_KEY_ID: 'id',
  R2_SECRET_ACCESS_KEY: 'key',
  R2_PUBLIC_URL: 'https://r2.example',
}

async function fieldNames(slug: 'media' | 'documents', env: Record<string, string>) {
  vi.resetModules()
  vi.stubEnv('R2_BUCKET', '')
  for (const [name, value] of Object.entries(env)) vi.stubEnv(name, value)
  const { default: config } = await import('@payload-config')
  const collection = (await config).collections.find((c) => c.slug === slug)!
  return collection.flattenedFields.map((f) => f.name).sort()
}

const newestSnapshot = () => {
  const file = readdirSync('src/migrations').filter((f) => f.endsWith('.json')).sort().at(-1)!
  return JSON.parse(readFileSync(`src/migrations/${file}`, 'utf8')) as { tables: Record<string, { columns: object }> }
}

// The storage plugin adds columns of its own. Migrations are generated without R2, so the
// columns must be there either way, or the first deploy with R2 cannot read any photo.
describe.each(['media', 'documents'] as const)('storage fields of %s', (slug) => {
  afterEach(() => vi.unstubAllEnvs())

  it('are the same with and without R2', async () => {
    const local = await fieldNames(slug, {})
    expect(local).toContain('_objectKey')
    expect(await fieldNames(slug, R2)).toEqual(local)
  })

  it('have their column in the migrations', () => {
    expect(Object.keys(newestSnapshot().tables[`public.${slug}`].columns)).toContain('_objectkey')
  })
})
