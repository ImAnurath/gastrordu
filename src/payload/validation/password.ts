export const PASSWORD_MIN_LENGTH = 10

/**
 * Password policy for admin users: at least 10 characters, with at least one
 * letter and one digit. Returns `true` when valid, otherwise a Turkish error
 * message (Payload's field-validation convention).
 */
export function validatePassword(pw: string): true | string {
  if (typeof pw !== 'string' || pw.length < PASSWORD_MIN_LENGTH) {
    return `Şifre en az ${PASSWORD_MIN_LENGTH} karakter olmalıdır.`
  }
  if (!/\p{L}/u.test(pw)) {
    return 'Şifre en az bir harf içermelidir.'
  }
  if (!/\d/.test(pw)) {
    return 'Şifre en az bir rakam içermelidir.'
  }
  return true
}
