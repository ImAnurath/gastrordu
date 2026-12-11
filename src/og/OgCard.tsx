import { fitTitle } from '@/lib/og'

export const OG_SIZE = { width: 1200, height: 630 }

/** The branded share card (Satori subset of CSS: flexbox only, inline styles). */
export function OgCard({ title, meta, siteName, logo }: { title: string; meta?: string; siteName: string; logo: string }) {
  const { text, fontSize } = fitTitle(title)
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        background: '#16263F',
        color: '#F4F0E5',
        fontFamily: 'Archivo',
        fontWeight: 800,
        padding: '56px 72px 68px',
        position: 'relative',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center' }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- Satori, not the browser */}
        <img src={logo} width={120} height={120} alt="" />
        <div style={{ display: 'flex', marginLeft: 28, fontSize: 40, color: '#F4F0E5' }}>{siteName}</div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', fontSize, lineHeight: 1.15, color: '#F4F0E5' }}>{text}</div>
        {meta ? <div style={{ display: 'flex', marginTop: 28, fontSize: 36, color: '#48B4D6' }}>{meta}</div> : null}
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 12, display: 'flex', background: '#E9694E' }} />
    </div>
  )
}
