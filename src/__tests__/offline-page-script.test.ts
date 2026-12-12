import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'

const html = readFileSync(join(process.cwd(), 'public', 'offline.html'), 'utf8')
const script = /<script>([\s\S]*)<\/script>/.exec(html)![1]
const O = location.origin

function page(title: string) {
  return new Response(`<html><head><title>${title}</title></head><body></body></html>`, { headers: { 'content-type': 'text/html' } })
}

async function run(entries: Record<string, Response>, festival: string | null) {
  document.body.innerHTML = '<ul id="list"></ul><p id="empty" hidden></p>'
  const all: Record<string, Response> = { ...entries }
  all[`${O}/offline-urls.json`] = Response.json({ urls: festival ? ['/', festival] : ['/'], festival })
  const cache = {
    keys: async () => Object.keys(all).map((u) => new Request(u)),
    match: async (k: string | Request) => all[typeof k === 'string' ? (k.startsWith('/') ? O + k : k) : k.url]?.clone(),
  }
  ;(globalThis as unknown as { caches: unknown }).caches = { open: async () => cache }
  new Function(script)()
  await new Promise((r) => setTimeout(r, 50))
  return [...document.querySelectorAll('#list a')].map((a) => ({ href: a.getAttribute('href'), text: a.textContent }))
}

afterEach(() => delete (globalThis as { caches?: unknown }).caches)

describe('offline.html script', () => {
  it('lists the festival first, decodes titles, and hides admin, api, rsc and bookkeeping entries', async () => {
    const links = await run(
      {
        [`${O}/`]: page('Ana | GastroOrdu'),
        [`${O}/etkinlikler/f`]: page('Ordu&#x27;nun &amp; Fındık'),
        [`${O}/admin/x`]: page('Admin'),
        [`${O}/api/x`]: page('Api'),
        [`${O}/haberler?_rsc=abc`]: page('Rsc'),
        [`${O}/__gastro-warm-stamp`]: new Response('1'),
      },
      '/etkinlikler/f',
    )
    expect(links.map((l) => l.href)).toEqual(['/etkinlikler/f', '/'])
    expect(links[0].text).toBe("Ordu'nun & Fındık")
  })
  it('shows the empty state when nothing is saved', async () => {
    expect(await run({}, null)).toEqual([])
    expect(document.getElementById('empty')!.hidden).toBe(false)
  })
})
