import { Archivo, Dancing_Script, Source_Serif_4 } from 'next/font/google'

// Shared by the site root layout and global-not-found (which bypasses all layouts).
const archivo = Archivo({ subsets: ['latin-ext'], weight: ['400','500','600','700','800','900'], variable: '--font-archivo' })
const dancing = Dancing_Script({ subsets: ['latin-ext'], weight: ['600','700'], variable: '--font-dancing' })
const sourceSerif = Source_Serif_4({ subsets: ['latin-ext'], weight: ['400','500','600'], variable: '--font-source-serif' })

export const fontVariables = `${archivo.variable} ${dancing.variable} ${sourceSerif.variable}`
