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

/**
 * Whether Payload may auto-push the schema (`push: true`) to the database.
 * Only in local dev. Push also writes a `{ name: 'dev', batch: -1 }` row into
 * `payload_migrations`, which makes every later `payload migrate` hit an
 * interactive dev-mode prompt, so it must never touch a production database:
 * not under NODE_ENV=production, and not during the production seed override.
 */
export function shouldPushSchema(env: Record<string, string | undefined>): boolean {
  return env.NODE_ENV !== 'production' && !env.SEED_ALLOW_PRODUCTION
}

export type SeedGuard = { ok: true } | { ok: false; message: string }

/**
 * Guard for `npm run seed`. Production seeding requires an explicit override
 * AND NODE_ENV=production (so schema push is off); anything else is refused.
 */
export function checkSeedGuard(env: Record<string, string | undefined>, argv: string[]): SeedGuard {
  const override = argv.includes('--allow-production') || env.SEED_ALLOW_PRODUCTION === '1'
  const production = env.NODE_ENV === 'production'
  if (production && !override) {
    return {
      ok: false,
      message:
        'Seed canlı ortamda (NODE_ENV=production) çalıştırılmaz.\n' +
        'Gerçekten gerekiyorsa: npx cross-env NODE_ENV=production SEED_ALLOW_PRODUCTION=1 npm run seed',
    }
  }
  if (override && !production) {
    return {
      ok: false,
      message:
        'SEED_ALLOW_PRODUCTION yalnızca NODE_ENV=production ile kullanılabilir; aksi halde Payload şemayı canlı veritabanına "dev" olarak iter ve sonraki migrate komutları bozulur.\n' +
        'Kullanın: npx cross-env NODE_ENV=production SEED_ALLOW_PRODUCTION=1 npm run seed',
    }
  }
  return { ok: true }
}
