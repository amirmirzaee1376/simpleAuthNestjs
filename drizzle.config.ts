import { defineConfig } from 'drizzle-kit'
import { config as loadDotEnv } from 'dotenv'

loadDotEnv({
  path: process.env.APP_STAGE === 'test' ? '.env.test' : '.env',
})

const databaseUrl = process.env.DATABASE_URL

if (!databaseUrl) {
  throw new Error('DATABASE_URL is required for Drizzle Kit')
}

export default defineConfig({
  schema: './src/database/schema/index.ts',
  out: './drizzle/migrations',
  dialect: 'postgresql',
  dbCredentials: {
    url: databaseUrl,
  },
  verbose: true,
  strict: true,
})