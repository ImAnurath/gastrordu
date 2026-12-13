import { Archivo, Dancing_Script, Source_Serif_4 } from 'next/font/google'

// Shared by the site root layout and global-not-found (which bypasses all layouts).
// Variable fonts (no `weight` list): one file per subset serves every weight the site uses.
// Latin letters live in `latin`, Turkish ş/ğ/İ in `latin-ext`; the browser fetches only what a page needs.
const archivo = Archivo({ subsets: ['latin', 'latin-ext'], variable: '--font-archivo' })
const dancing = Dancing_Script({ subsets: ['latin', 'latin-ext'], preload: false, variable: '--font-dancing' })
const sourceSerif = Source_Serif_4({ subsets: ['latin', 'latin-ext'], variable: '--font-source-serif' })

export const fontVariables = `${archivo.variable} ${dancing.variable} ${sourceSerif.variable}`
