# Balcão Corporativo

Marketplace corporativo (estilo OLX interno) construído com Next.js, Tailwind CSS e Supabase.

**URL de produção:** `https://balcao.leandrosouza.info`

Copie `.env.example` para `.env` e preencha as variáveis antes de executar.

## Pré-requisitos

- Docker e Docker Compose

## Build e execução (Docker)

```bash
cp .env.example .env
docker compose build --no-cache
docker compose up -d
```

Aplicação disponível em `http://localhost:3030`.

## Ícones PWA (iPhone / Tela de Início)

Os PNGs são gerados automaticamente no **build Docker** a partir de `public/icons/icon.svg` (`npm run icons` no Dockerfile). Não é necessário `npm install` na máquina host.

Para alterar o ícone, edite o SVG e rebuild:

```bash
docker compose build --no-cache
docker compose up -d
```

## Desenvolvimento local (opcional)

Requer Node.js 18+ instalado na máquina:

```bash
npm install
npm run dev
```

## Migração do banco

Execute no Supabase Studio → SQL Editor, nesta ordem:

1. `supabase/migrations/001_bc_foundation.sql`
2. `supabase/migrations/002_bc_listings_category.sql`
3. `supabase/migrations/003_bc_listing_images_storage.sql`
4. `supabase/migrations/005_bc_search_unaccent.sql`
5. `supabase/migrations/006_bc_listings_location.sql`
6. `supabase/migrations/007_profiles_preferences.sql`

## Testes locais

```bash
npm run icons          # gera PNGs a partir de icon.svg
npm run build          # build de produção
npm run lint           # ESLint
npm run test:supabase  # smoke test das tabelas bc_*
```
