/**
 * CLI entry: `npm run seed` (payload run src/seed/run.ts).
 * Create-only: existing documents are never touched, so re-running is safe.
 *
 * Refuses to run when NODE_ENV=production unless explicitly allowed. `payload run`
 * swallows `--flags` (its argument parser only forwards positionals), so the flag
 * must come after a bare `--`:  npm run seed -- -- --allow-production
 * SEED_ALLOW_PRODUCTION=1 works too.
 *
 * Top-level await is deliberate: `payload run` exits as soon as this module finishes evaluating.
 */
import config from '@payload-config'
import { getPayload } from 'payload'
import { formatReport, seed } from './index'

const allowed = process.argv.includes('--allow-production') || process.env.SEED_ALLOW_PRODUCTION === '1'

if (process.env.NODE_ENV === 'production' && !allowed) {
  console.error(
    'Seed canlı ortamda (NODE_ENV=production) çalıştırılmaz.\n' +
      'Gerçekten gerekiyorsa: npm run seed -- -- --allow-production  (ya da SEED_ALLOW_PRODUCTION=1)',
  )
  process.exit(1)
}

const payload = await getPayload({ config })
try {
  const report = await seed(payload)
  console.log('\nSeed tamamlandı (var olan kayıtlar atlandı, hiçbiri güncellenmedi):\n')
  console.log(formatReport(report))
} catch (err) {
  console.error(err)
  process.exitCode = 1
} finally {
  await payload.destroy()
}
