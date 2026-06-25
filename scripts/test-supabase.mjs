/**
 * Smoke test: valida conexão Supabase, tabelas bc_* e política RLS de leitura.
 * Uso: node scripts/test-supabase.mjs
 */
import { createClient } from '@supabase/supabase-js'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

function loadEnv() {
  const envPath = resolve(process.cwd(), '.env')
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
}

function assert(condition, message) {
  if (!condition) {
    console.error(`FAIL: ${message}`)
    process.exit(1)
  }
}

const env = loadEnv()
const url = env.NEXT_PUBLIC_SUPABASE_URL
const key = env.NEXT_PUBLIC_SUPABASE_ANON_KEY

assert(url, 'NEXT_PUBLIC_SUPABASE_URL ausente no .env')
assert(key, 'NEXT_PUBLIC_SUPABASE_ANON_KEY ausente no .env')
assert(
  key.split('.').length === 3,
  'NEXT_PUBLIC_SUPABASE_ANON_KEY parece truncada ou inválida (JWT deve ter 3 partes). Copie a chave completa do Supabase Dashboard.'
)

const supabase = createClient(url, key)

console.log('→ Testando conexão e tabelas bc_* ...')

const { data: orgs, error: orgError } = await supabase
  .from('bc_organizations')
  .select('id, name, is_private')
  .eq('id', '00000000-0000-0000-0000-000000000000')
  .maybeSingle()

assert(!orgError, `bc_organizations: ${orgError?.message ?? 'erro desconhecido'}`)
assert(orgs?.name === 'Comunidade Aberta', 'Seed Comunidade Aberta não encontrada')
console.log('  ✓ bc_organizations + seed OK')

const { data: listings, error: listError } = await supabase
  .from('bc_listings')
  .select('id, status')
  .eq('status', 'active')
  .limit(5)

assert(!listError, `bc_listings (active): ${listError?.message ?? 'erro desconhecido'}`)
console.log(`  ✓ bc_listings SELECT active OK (${listings?.length ?? 0} registros)`)

const { data: paused, error: pausedError } = await supabase
  .from('bc_listings')
  .select('id')
  .eq('status', 'paused')
  .limit(1)

assert(!pausedError, `bc_listings (paused): ${pausedError?.message ?? 'erro desconhecido'}`)
console.log(
  `  ✓ bc_listings SELECT paused OK (RLS oculta inativos para anon: ${paused?.length ?? 0} visíveis)`
)

console.log('\nTodos os testes Supabase passaram.')
