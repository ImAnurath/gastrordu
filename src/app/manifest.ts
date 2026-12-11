import type { MetadataRoute } from 'next'

// Lets visitors add the site to their home screen; the service worker makes it work offline.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'GastroOrdu',
    short_name: 'GastroOrdu',
    description: 'Ordu Gastronomi Festivali',
    lang: 'tr',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    theme_color: '#16263F',
    background_color: '#F4F0E5',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
