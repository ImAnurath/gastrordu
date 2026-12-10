/**
 * CLI entry: `npm run seed` (payload run src/seed/run.ts).
 * Create-only: existing documents are never touched, so re-running is safe.
 *
 * Refuses to run when NODE_ENV=production unless SEED_ALLOW_PRODUCTION=1, and refuses
 * the override unless NODE_ENV=production (see checkSeedGuard in payload/env.ts):
 *   npx cross-env NODE_ENV=production SEED_ALLOW_PRODUCTION=1 npm run seed
 *
 * Top-level await is deliberate: `payload run` exits as soon as this module finishes evaluating.
 */
import config from '@payload-config'
import { getPayload } from 'payload'
import { checkSeedGuard } from '../payload/env'
import { formatReport, seed } from './index'

const guard = checkSeedGuard(process.env, process.argv)
if (!guard.ok) {
  console.error(guard.message)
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
