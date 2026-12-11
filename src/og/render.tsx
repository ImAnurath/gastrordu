import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'
import { OG_SIZE, OgCard } from './OgCard'

const assets = (async () => {
  const font = (name: string) => readFile(join(process.cwd(), 'src/og/fonts', name))
  const [latin, latinExt, logo] = await Promise.all([
    font('archivo-latin-800-normal.woff'),
    font('archivo-latin-ext-800-normal.woff'),
    readFile(join(process.cwd(), 'public/logo.png')),
  ])
  return { latin, latinExt, logo: `data:image/png;base64,${logo.toString('base64')}` }
})()

/** Cache for a year when the URL is versioned (`?v=<updatedAt>`), an hour otherwise. */
const cacheControl = (request: Request) =>
  new URL(request.url).searchParams.has('v') ? 'public, max-age=31536000, immutable' : 'public, max-age=3600'

export async function renderOg(request: Request, card: { title: string; meta?: string; siteName: string }): Promise<Response> {
  const { latin, latinExt, logo } = await assets
  return new ImageResponse(<OgCard {...card} logo={logo} />, {
    ...OG_SIZE,
    fonts: [
      { name: 'Archivo', data: latin, weight: 800, style: 'normal' },
      { name: 'Archivo', data: latinExt, weight: 800, style: 'normal' },
    ],
    headers: { 'Cache-Control': cacheControl(request) },
  })
}
