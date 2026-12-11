import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { keepSiteEntries, siteChunkSet } from '../sw-precache'

let dir: string

function write(rel: string, content: string) {
  const file = path.join(dir, rel)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, content)
}

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sw-precache-'))
  write(
    'server/app/(site)/x/page_client-reference-manifest.js',
    'globalThis.__RSC_MANIFEST = globalThis.__RSC_MANIFEST || {};\n' +
      'globalThis.__RSC_MANIFEST["/x/page"] = {"entryJSFiles": {"a": ["/_next/static/chunks/site1.js"]}, "entryCSSFiles": {"a": [{"path": "static/chunks/site.css"}]}}',
  )
  // Real Turbopack manifests build the strings from prefix variables.
  write(
    'server/app/(site)/layout_client-reference-manifest.js',
    'var p0 = "/_next/static/chunks/";\n' +
      'globalThis.__RSC_MANIFEST = globalThis.__RSC_MANIFEST || {};\n' +
      'globalThis.__RSC_MANIFEST["/(site)/layout"] = {"clientModules": {"m": {"chunks": [p0 + "site1.js"]}}}',
  )
  write(
    'server/app/(payload)/admin/page_client-reference-manifest.js',
    'globalThis.__RSC_MANIFEST = globalThis.__RSC_MANIFEST || {};\n' +
      'globalThis.__RSC_MANIFEST["/admin/page"] = {"entryJSFiles": {"a": ["/_next/static/chunks/admin1.js"]}}',
  )
  write(
    'build-manifest.json',
    JSON.stringify({ rootMainFiles: ['static/chunks/main.js'], polyfillFiles: ['static/chunks/poly.js'] }),
  )
})

afterEach(() => {
  fs.rmSync(dir, { recursive: true, force: true })
})

describe('siteChunkSet', () => {
  it('collects chunk paths from (site) client-reference manifests and the root main files', () => {
    expect([...siteChunkSet(dir)].sort()).toEqual([
      'static/chunks/main.js',
      'static/chunks/poly.js',
      'static/chunks/site.css',
      'static/chunks/site1.js',
    ])
  })

  it('never includes a chunk listed only under (payload)', () => {
    expect(siteChunkSet(dir).has('static/chunks/admin1.js')).toBe(false)
  })

  it('keeps a chunk that both a site page and an admin page use', () => {
    write(
      'server/app/(payload)/admin/[[...segments]]/page_client-reference-manifest.js',
      'globalThis.__RSC_MANIFEST = globalThis.__RSC_MANIFEST || {};\n' +
        'globalThis.__RSC_MANIFEST["/admin/[[...segments]]/page"] = {"entryJSFiles": {"a": ["/_next/static/chunks/site1.js", "/_next/static/chunks/admin2.js"]}}',
    )
    const set = siteChunkSet(dir)
    expect(set.has('static/chunks/site1.js')).toBe(true)
    expect(set.has('static/chunks/admin2.js')).toBe(false)
  })

  it('keeps the root _not-found and _global-error chunks', () => {
    for (const name of ['_not-found', '_global-error']) {
      write(
        `server/app/${name}/page_client-reference-manifest.js`,
        'globalThis.__RSC_MANIFEST = globalThis.__RSC_MANIFEST || {};\n' +
          `globalThis.__RSC_MANIFEST["/${name}/page"] = {"entryJSFiles": {"a": ["/_next/static/chunks/${name}.js"]}}`,
      )
    }
    const set = siteChunkSet(dir)
    expect(set.has('static/chunks/_not-found.js')).toBe(true)
    expect(set.has('static/chunks/_global-error.js')).toBe(true)
  })

  it('never includes chunks from a route group or folder it does not list', () => {
    write(
      'server/app/(new)/x/page_client-reference-manifest.js',
      'globalThis.__RSC_MANIFEST = globalThis.__RSC_MANIFEST || {};\n' +
        'globalThis.__RSC_MANIFEST["/x/page"] = {"entryJSFiles": {"a": ["/_next/static/chunks/new1.js"]}}',
    )
    write(
      'server/app/other/page_client-reference-manifest.js',
      'globalThis.__RSC_MANIFEST = globalThis.__RSC_MANIFEST || {};\n' +
        'globalThis.__RSC_MANIFEST["/other/page"] = {"entryJSFiles": {"a": ["/_next/static/chunks/other1.js"]}}',
    )
    const set = siteChunkSet(dir)
    expect(set.has('static/chunks/new1.js')).toBe(false)
    expect(set.has('static/chunks/other1.js')).toBe(false)
  })

  it('returns an empty set when there is no server/app folder', () => {
    const empty = fs.mkdtempSync(path.join(os.tmpdir(), 'sw-precache-empty-'))
    try {
      expect(siteChunkSet(empty).size).toBe(0)
    } finally {
      fs.rmSync(empty, { recursive: true, force: true })
    }
  })

  it('still collects site chunks when build-manifest.json is missing', () => {
    fs.rmSync(path.join(dir, 'build-manifest.json'))
    expect([...siteChunkSet(dir)].sort()).toEqual(['static/chunks/site.css', 'static/chunks/site1.js'])
  })
})

describe('keepSiteEntries', () => {
  it('keeps public files and site chunks, drops admin-only chunks', () => {
    const entries = [
      { url: '.next/static/chunks/site1.js', revision: null },
      { url: '.next/static/chunks/admin1.js', revision: null },
      { url: 'public/offline.html', revision: 'r1' },
    ]
    expect(keepSiteEntries(entries, new Set(['static/chunks/site1.js'])).map((e) => e.url)).toEqual([
      '.next/static/chunks/site1.js',
      'public/offline.html',
    ])
  })

  it('drops a chunk that only the admin ((payload)) manifests list', () => {
    const entries = [
      { url: '.next/static/chunks/site1.js', revision: null },
      { url: '.next/static/chunks/admin1.js', revision: null },
    ]
    const kept = keepSiteEntries(entries, siteChunkSet(dir)).map((e) => e.url)
    expect(kept).toEqual(['.next/static/chunks/site1.js'])
  })

  it('honours a custom distDir', () => {
    const entries = [
      { url: 'build/static/chunks/site1.js', revision: null },
      { url: 'build/static/chunks/admin1.js', revision: null },
    ]
    expect(keepSiteEntries(entries, new Set(['static/chunks/site1.js']), 'build').map((e) => e.url)).toEqual([
      'build/static/chunks/site1.js',
    ])
  })
})
