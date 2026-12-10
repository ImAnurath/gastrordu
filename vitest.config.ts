import { defineConfig } from 'vitest/config'
import { loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

export default defineConfig(({ mode }) => {
  // Load .env (all keys, no prefix filter) so tests see the same vars as the app.
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react()],
    test: {
      environment: 'jsdom',
      globals: true,
      // Int test files share one Postgres DB and wipe tables in beforeEach.
      fileParallelism: false,
      setupFiles: ['./vitest.setup.ts'],
      env: {
        ...env,
        // Tests never touch the dev database: DB (integration) tests run against
        // DATABASE_URL_TEST. Without it, DATABASE_URL is blanked so they fail fast.
        DATABASE_URL: env.DATABASE_URL_TEST ?? '',
      },
    },
    resolve: {
      alias: {
        // `server-only` throws unless resolved with the react-server condition (Next does
        // that); tests import server modules directly, so point it at its no-op entry.
        'server-only': fileURLToPath(new URL('./node_modules/server-only/empty.js', import.meta.url)),
        '@payload-config': fileURLToPath(new URL('./src/payload.config.ts', import.meta.url)),
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
  }
})
