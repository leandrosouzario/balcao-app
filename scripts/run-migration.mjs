/**
 * Executa um arquivo SQL de migration no Postgres do Supabase.
 * Requer SUPABASE_DB_URL (connection string postgres) no .env.
 *
 * Uso: node scripts/run-migration.mjs supabase/migrations/008_bc_listing_favorites.sql
 */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import pg from 'pg'

const { Client } = pg

function loadEnv() {
  const envPath = resolve(process.cwd(), '.env')
  try {
    const content = readFileSync(envPath, 'utf8')
    const env = {}
    for (const line of content.split('\n')) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('#')) continue
      const eq = trimmed.indexOf('=')
      if (eq === -1) continue
      env[trimmed.slice(0, eq)] = trimmed.slice(eq + 1)
    }
    return env
  } catch {
    return {}
  }
}

const migrationPath = process.argv[2]
if (!migrationPath) {
  console.error('Uso: node scripts/run-migration.mjs <caminho-do-sql>')
  process.exit(1)
}

const env = { ...process.env, ...loadEnv() }
const dbUrl = env.SUPABASE_DB_URL ?? env.DATABASE_URL

if (!dbUrl) {
  console.error(
    'SUPABASE_DB_URL ou DATABASE_URL ausente. Defina no .env para executar migrations.'
  )
  process.exit(1)
}

const sql = readFileSync(resolve(process.cwd(), migrationPath), 'utf8')
const client = new Client({ connectionString: dbUrl, ssl: { rejectUnauthorized: false } })

try {
  await client.connect()
  console.log(`→ Executando ${migrationPath} ...`)
  await client.query(sql)
  console.log('✓ Migration aplicada com sucesso.')
} catch (error) {
  console.error('FAIL:', error.message)
  process.exit(1)
} finally {
  await client.end()
}
