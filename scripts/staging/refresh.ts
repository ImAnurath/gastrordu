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
import { DeleteObjectsCommand } from '@aws-sdk/client-s3'
import {
  checkNeonBranch,
  checkRefreshTargets,
  copyObject,
  listAllObjects,
  makeS3,
  parseEnvFile,
  planSync,
  type NeonBranchInfo,
} from './refresh-lib'

const LIVE_FILE = '.env.golive.local'
const STAGING_FILE = '.env.staging.local'
const NEON_BRANCH = 'staging'
const NEON_PARENT = 'production'
const COPY_CONCURRENCY = 4

const readEnv = (file: string) => (fs.existsSync(file) ? parseEnvFile(fs.readFileSync(file, 'utf8')) : {})

/** Neon CLI call with an explicit project (never the .neon link or NEON_PROJECT_ID of the shell). */
const neon = (projectId: string, args: string[]) => {
  // One command string: args are constants and projectId is checked to be [a-z0-9-] in refresh-lib.
  const r = spawnSync(['neon', ...args, '--project-id', projectId].join(' '), { encoding: 'utf8', shell: true })
  if (r.status !== 0) throw new Error(`neon ${args[0]} ${args[1] ?? ''} failed: ${(r.stderr || '').trim().slice(0, 300)}`)
  return r.stdout.trim()
}

const currentGitBranch = () =>
  spawnSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { encoding: 'utf8' }).stdout.trim()

const check = checkRefreshTargets(readEnv(LIVE_FILE), readEnv(STAGING_FILE))
if (!check.ok) {
  console.error(`Refresh refused (${LIVE_FILE} / ${STAGING_FILE}):`)
  for (const p of check.problems) console.error(`  - ${p}`)
  process.exit(1)
}
const { live, staging } = check
const liveS3 = makeS3(live)
const stagingS3 = makeS3(staging)
const confirmed = process.argv.includes('--yes')

// Is the branch the CLI would reset really our staging database?
const projectId = staging.NEON_PROJECT_ID
let neonProblems: string[]
try {
  neonProblems = checkNeonBranch({
    projectId,
    stagingBranch: JSON.parse(neon(projectId, ['branches', 'get', NEON_BRANCH, '-o', 'json'])) as NeonBranchInfo,
    productionBranch: JSON.parse(neon(projectId, ['branches', 'get', NEON_PARENT, '-o', 'json'])) as NeonBranchInfo,
    branchConnectionString: neon(projectId, ['connection-string', NEON_BRANCH]),
    stagingDatabaseUrl: staging.DATABASE_URL,
  })
} catch (err) {
  neonProblems = [(err as Error).message]
}
if (neonProblems.length) {
  console.error('Refresh refused (Neon):')
  for (const p of neonProblems) console.error(`  - ${p}`)
  process.exit(1)
}

const [liveObjects, stagingObjects] = await Promise.all([
  listAllObjects(liveS3, live.R2_BUCKET),
  listAllObjects(stagingS3, staging.R2_BUCKET),
])
const plan = planSync(liveObjects, stagingObjects)
const onStagingBranch = currentGitBranch() === 'staging'

console.log('Refresh staging from live:')
console.log(`  - Neon project ${projectId}, branch "${NEON_BRANCH}": reset from "${NEON_PARENT}" (all staging data replaced by live)`)
console.log(`  - Buckets: ${live.R2_BUCKET} (read only) -> ${staging.R2_BUCKET}`)
console.log(`  - Migrations on staging: ${onStagingBranch ? 'run from this checkout' : 'no (not on the staging branch; redeploy staging instead)'}`)
console.log(`  - Photos: ${plan.copy.length} to copy, ${plan.remove.length} to remove from staging, ${plan.same} unchanged`)

if (!confirmed) {
  console.log('\nDry run. Nothing changed. Run again with --yes to do it: npm run staging:refresh -- --yes')
  process.exit(0)
}

// 1. Database
const reset = spawnSync(['neon', 'branches', 'reset', NEON_BRANCH, '--parent', '--project-id', projectId].join(' '), {
  stdio: 'inherit',
  shell: true,
})
if (reset.status !== 0) {
  console.error('Neon reset failed; nothing else was changed.')
  process.exit(1)
}

// 2. Migrations (only with the staging branch's own code)
if (onStagingBranch) {
  const migrate = spawnSync('npm run payload migrate', {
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
        await copyObject(liveS3, stagingS3, live.R2_BUCKET, staging.R2_BUCKET, key)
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
