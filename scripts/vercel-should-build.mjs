// Vercel "Ignored Build Step" (vercel.json ignoreCommand): exit 1 = build, exit 0 = skip.
// Only master (live) and staging build; every other branch would run migrations against
// a database it has no business touching.
const BUILD_BRANCHES = ['master', 'staging']

const ref = process.env.VERCEL_GIT_COMMIT_REF ?? ''

if (BUILD_BRANCHES.includes(ref)) {
  console.log(`Building ${ref}.`)
  process.exit(1)
}

console.log(`Skipping build: branch "${ref || '(none)'}" is not master or staging.`)
process.exit(0)
