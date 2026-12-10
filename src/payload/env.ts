/**
 * Reads a required environment variable, failing fast with a message that
 * names it (instead of letting Payload/pg start with an empty value).
 */
export function requireEnv(name: string): string {
  const value = process.env[name]
  if (value === undefined || value.trim() === '') {
    throw new Error(
      `Ortam değişkeni eksik: ${name} tanımlı değil (.env dosyasına ekleyin). ` +
        `Missing environment variable: ${name} is not set (see .env.example).`,
    )
  }
  return value
}
