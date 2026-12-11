/* eslint-disable @next/next/no-img-element -- admin chrome, no image optimizer needed */
export function Logo() {
  return (
    <div className="gastro-brand-logo">
      <img src="/logo.png" alt="GastroOrdu" style={{ maxHeight: 64, width: 'auto' }} />
      <span className="gastro-brand-logo__text">Yönetim Paneli</span>
    </div>
  )
}
