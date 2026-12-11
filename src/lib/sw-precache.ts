import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'

// Build-time helpers for the Serwist route: decide which built files the service worker
// saves ahead. Visitors only: chunks used solely by the Payload admin are never precached.

type ManifestEntry = { url: string; revision?: string | null }

const CHUNK = /^(\/_next\/)?static\/(chunks|css|media)\//

function walkStrings(value: unknown, found: Set<string>) {
  if (typeof value === 'string') {
    if (CHUNK.test(value)) found.add(value.replace(/^\/_next\//, ''))
  } else if (Array.isArray(value)) {
    for (const v of value) walkStrings(v, found)
  } else if (value && typeof value === 'object') {
    for (const v of Object.values(value)) walkStrings(v, found)
  }
}

function clientManifests(dir: string): string[] {
  if (!fs.existsSync(dir)) return []
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name)
    if (e.isDirectory()) return clientManifests(full)
    return e.name.endsWith('client-reference-manifest.js') ? [full] : []
  })
}

// Allow-list, not deny-list: a new route group is never precached until it is added here.
const ROOT_PAGES = ['_not-found', '_global-error']

function siteManifests(appDir: string): string[] {
  const roots = ROOT_PAGES.map((name) => path.join(appDir, name, 'page_client-reference-manifest.js'))
  return [...clientManifests(path.join(appDir, '(site)')), ...roots.filter((f) => fs.existsSync(f))]
}

/**
 * Chunk paths (`static/chunks/x.js`) that any visitor page can load: everything listed in the
 * client-reference manifests under `(site)` and the root `_not-found` / `_global-error` pages,
 * plus the root main and polyfill files.
 */
export function siteChunkSet(distDir: string): Set<string> {
  const found = new Set<string>()
  for (const file of siteManifests(path.join(distDir, 'server', 'app'))) {
    // Each manifest is a script that assigns globalThis.__RSC_MANIFEST; run it in isolation.
    const sandbox: { __RSC_MANIFEST?: unknown } = {}
    vm.runInNewContext(fs.readFileSync(file, 'utf8'), sandbox)
    walkStrings(sandbox.__RSC_MANIFEST, found)
  }
  const buildManifest = path.join(distDir, 'build-manifest.json')
  if (fs.existsSync(buildManifest)) {
    const { rootMainFiles = [], polyfillFiles = [] } = JSON.parse(fs.readFileSync(buildManifest, 'utf8'))
    walkStrings([...rootMainFiles, ...polyfillFiles], found)
  }
  return found
}

/** Keeps `public/...` entries and `<distDir>/static/...` entries whose chunk is in `site`. */
export function keepSiteEntries<T extends ManifestEntry>(entries: T[], site: Set<string>, distDir = '.next'): T[] {
  const prefix = `${distDir.replace(/\/$/, '')}/`
  return entries.filter((e) => {
    if (e.url.startsWith('public/')) return true
    return e.url.startsWith(prefix) && site.has(e.url.slice(prefix.length))
  })
}
