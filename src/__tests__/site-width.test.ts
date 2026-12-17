import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'
import config from '../../tailwind.config'

const SRC = join(__dirname, '..')

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return name === '__tests__' ? [] : sourceFiles(path)
    return /\.(ts|tsx)$/.test(name) ? [path] : []
  })
}

describe('site width on wide screens', () => {
  it('no source file hardcodes the old 1440px cap', () => {
    const offenders = sourceFiles(SRC)
      .filter((f) => readFileSync(f, 'utf8').includes('max-w-[1440px]'))
      .map((f) => relative(SRC, f))
    expect(offenders).toEqual([])
  })

  it('tailwind exposes max-w-site = 1760px', () => {
    const maxWidth = (config.theme?.extend as { maxWidth?: Record<string, string> } | undefined)?.maxWidth
    expect(maxWidth?.site).toBe('1760px')
  })

  it('hero media grows only above 1440px', () => {
    const hero = readFileSync(join(SRC, 'blocks/hero/Component.tsx'), 'utf8')
    expect(hero).toContain('min-[1441px]:max-w-[760px]')
    expect(hero).toContain('flex-[1_1_380px]')
    expect(hero).toContain('(min-width: 1441px) 760px')
  })
})
