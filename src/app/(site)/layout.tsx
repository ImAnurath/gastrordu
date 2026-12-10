import type { Metadata } from 'next'
import { Archivo, Dancing_Script, Source_Serif_4 } from 'next/font/google'
import { Footer } from '@/components/Footer'
import '../globals.css'

const archivo = Archivo({ subsets: ['latin-ext'], weight: ['400','500','600','700','800','900'], variable: '--font-archivo' })
const dancing = Dancing_Script({ subsets: ['latin-ext'], weight: ['600','700'], variable: '--font-dancing' })
const sourceSerif = Source_Serif_4({ subsets: ['latin-ext'], weight: ['400','500','600'], variable: '--font-source-serif' })

export const metadata: Metadata = {
  title: 'Ordu Gastronomi Festivali',
  description: 'YEDAŞ Gastro Ordu Turizm & Gastronomi Festivali · 30–31 Temmuz 2026 · Tayfun Gürsoy Parkı',
}

// Root layout of the public site. The admin panel has its own root layout in
// app/(payload), so there is no top-level app/layout.tsx.
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" className={`${archivo.variable} ${dancing.variable} ${sourceSerif.variable}`}>
      <body className="font-body bg-cream text-navy">
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  )
}
