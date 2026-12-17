import { describe, expect, it } from 'vitest'
import { spawnSync } from 'node:child_process'
import path from 'node:path'

// Vercel's ignoreCommand: exit 1 means "build", exit 0 means "skip".
const script = path.resolve(__dirname, '../vercel-should-build.mjs')

function run(ref: string | undefined) {
  const env = { ...process.env }
  delete env.VERCEL_GIT_COMMIT_REF
  if (ref !== undefined) env.VERCEL_GIT_COMMIT_REF = ref
  return spawnSync(process.execPath, [script], { env, encoding: 'utf8' })
}

describe('vercel-should-build', () => {
  it('builds master', () => {
    const r = run('master')
    expect(r.status).toBe(1)
    expect(r.stdout).toMatch(/building master/i)
  })

  it('builds staging', () => {
    const r = run('staging')
    expect(r.status).toBe(1)
    expect(r.stdout).toMatch(/building staging/i)
  })

  it('skips a feature branch', () => {
    expect(run('feat/x').status).toBe(0)
  })

  it('skips when the ref is unset', () => {
    expect(run(undefined).status).toBe(0)
  })

  it('skips near-miss names', () => {
    expect(run('staging-old').status).toBe(0)
    expect(run('Master').status).toBe(0)
  })
})
