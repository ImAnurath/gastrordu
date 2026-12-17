/**
 * Refresh staging from live: `npm run staging:refresh` (dry run), then `npm run staging:refresh -- --yes`.
 *
 * 1. Checks .env.golive.local (live) and .env.staging.local (staging); refuses if staging points at live.
 * 2. Resets the Neon branch `staging` from its parent `production` (Neon CLI, logged in, project in .neon).
 * 3. If this checkout is on the `staging` branch, runs `payload migrate` on staging; otherwise asks
 *    for a staging redeploy so its migrations run there.
 * 4. Mirrors the live bucket into the staging bucket (live is only read).
 */
import fs from 'node:fs'
import { spawnSync } from 'node:child_process'
import {
  DeleteObjectsCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3'
import { checkRefreshTargets, listAllObjects, parseEnvFile, planSync, type RefreshEnv } from './refresh-lib'

const LIVE_FILE = '.env.golive.local'
const STAGING_FILE = '.env.staging.local'
const NEON_BRANCH = 'staging'
const COPY_CONCURRENCY = 4

const readEnv = (file: string) => (fs.existsSync(file) ? parseEnvFile(fs.readFileSync(file, 'utf8')) : {})

const s3For = (env: RefreshEnv) =>
  new S3Client({
    region: 'auto',
    endpoint: env.R2_ENDPOINT,
    forcePathStyle: true,
    credentials: { accessKeyId: env.R2_ACCESS_KEY_ID, secretAccessKey: env.R2_SECRET_ACCESS_KEY },
  })

const currentGitBranch = () =>
  spawnSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { encoding: 'utf8' }).stdout.trim()

const check = checkRefreshTargets(readEnv(LIVE_FILE), readEnv(STAGING_FILE))
if (!check.ok) {
  console.error(`Refresh refused (${LIVE_FILE} / ${STAGING_FILE}):`)
  for (const p of check.problems) console.error(`  - ${p}`)
  process.exit(1)
}
const { live, staging } = check
const liveS3 = s3For(live)
const stagingS3 = s3For(staging)
const confirmed = process.argv.includes('--yes')

const [liveObjects, stagingObjects] = await Promise.all([
  listAllObjects(liveS3, live.R2_BUCKET),
  listAllObjects(stagingS3, staging.R2_BUCKET),
])
const plan = planSync(liveObjects, stagingObjects)
const onStagingBranch = currentGitBranch() === 'staging'

console.log('Refresh staging from live:')
console.log(`  - Neon branch "${NEON_BRANCH}": reset from its parent (all staging data replaced by live)`)
console.log(`  - Migrations on staging: ${onStagingBranch ? 'run from this checkout' : 'no (not on the staging branch; redeploy staging instead)'}`)
console.log(`  - Photos: ${plan.copy.length} to copy, ${plan.remove.length} to remove from staging, ${plan.same} unchanged`)

if (!confirmed) {
  console.log('\nDry run. Nothing changed. Run again with --yes to do it: npm run staging:refresh -- --yes')
  process.exit(0)
}

// 1. Database
const reset = spawnSync('neon', ['branches', 'reset', NEON_BRANCH, '--parent'], { stdio: 'inherit', shell: true })
if (reset.status !== 0) {
  console.error('Neon reset failed; nothing else was changed.')
  process.exit(1)
}

// 2. Migrations (only with the staging branch's own code)
if (onStagingBranch) {
  const migrate = spawnSync('npm', ['run', 'payload', 'migrate'], {
    stdio: 'inherit',
    shell: true,
    env: {
      ...process.env,
      DATABASE_URL: staging.DATABASE_URL_UNPOOLED,
      PAYLOAD_SECRET: staging.PAYLOAD_SECRET,
      NEXT_PUBLIC_SERVER_URL: staging.NEXT_PUBLIC_SERVER_URL,
      NODE_ENV: 'production',
      // Empty (not unset) so .env cannot fill them in: migrations never need storage.
      R2_BUCKET: '',
      R2_ENDPOINT: '',
      R2_ACCESS_KEY_ID: '',
      R2_SECRET_ACCESS_KEY: '',
      R2_PUBLIC_URL: '',
    },
  })
  if (migrate.status !== 0) {
    console.error('Migrations on staging failed. Fix them, then redeploy staging.')
    process.exit(1)
  }
} else {
  console.log('Not on the staging branch: redeploy staging in Vercel so its migrations run.')
}

// 3. Photos
const failed: string[] = []
let copied = 0
const queue = [...plan.copy]
await Promise.all(
  Array.from({ length: COPY_CONCURRENCY }, async () => {
    for (let key = queue.shift(); key !== undefined; key = queue.shift()) {
      try {
        const obj = await liveS3.send(new GetObjectCommand({ Bucket: live.R2_BUCKET, Key: key }))
        await stagingS3.send(
          new PutObjectCommand({
            Bucket: staging.R2_BUCKET,
            Key: key,
            Body: obj.Body,
            ContentLength: obj.ContentLength,
            ContentType: obj.ContentType,
            CacheControl: obj.CacheControl,
          }),
        )
        copied++
      } catch (err) {
        failed.push(`${key} (copy: ${(err as Error).name})`)
      }
    }
  }),
)

let removed = 0
for (let i = 0; i < plan.remove.length; i += 1000) {
  const chunk = plan.remove.slice(i, i + 1000)
  try {
    const res = await stagingS3.send(
      new DeleteObjectsCommand({ Bucket: staging.R2_BUCKET, Delete: { Objects: chunk.map((Key) => ({ Key })) } }),
    )
    removed += chunk.length - (res.Errors?.length ?? 0)
    for (const e of res.Errors ?? []) failed.push(`${e.Key} (remove: ${e.Code})`)
  } catch (err) {
    for (const key of chunk) failed.push(`${key} (remove: ${(err as Error).name})`)
  }
}

console.log(`\nDone. Photos: ${copied} copied, ${removed} removed, ${plan.same} unchanged, ${failed.length} failed.`)
for (const f of failed) console.log(`  - ${f}`)
process.exit(failed.length ? 1 : 0)
