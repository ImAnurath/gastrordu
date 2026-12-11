export const BEFORE_LOGIN_COPY =
  "GastroOrdu yönetim paneline hoş geldiniz. Hesabınız yoksa Süper Yönetici'den isteyin."

export function BeforeLogin() {
  return <p className="gastro-before-login">{BEFORE_LOGIN_COPY}</p>
}
