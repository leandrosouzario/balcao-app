# Balcão Corporativo

Marketplace corporativo (estilo OLX interno) para compra e venda entre usuários do ecossistema.

**URL de produção:** `https://balcao.leandrosouza.info`  
**Porta local:** 3030

**Stack:** Next.js 16 · React 18 · Tailwind · TypeScript · Supabase SSR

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
7. `supabase/migrations/008_bc_listing_favorites.sql`
8. `supabase/migrations/009_bc_chat.sql`
9. `supabase/migrations/010_bc_chat_images_storage.sql`
10. `supabase/migrations/011_bc_profiles_public_read.sql`

A migration `011` é **obrigatória para o chat** exibir nomes e avatares de interlocutores. Adiciona política RLS em `public.profiles` para leitura por usuários autenticados; as queries do app limitam-se aos campos públicos (`id`, `display_name`, `avatar_url`, `created_at`).

## Variáveis de ambiente

| Variável | Obrigatória | Descrição | Exemplo |
|---|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Sim | URL canônica desta app | `https://balcao.leandrosouza.info` |
| `NEXT_PUBLIC_SUPABASE_URL` | Sim | URL do Supabase self-hosted | `https://supabase.leandrosouza.info` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Sim | Chave anon do Supabase | `eyJ...` |
| `NEXT_PUBLIC_AUTH_LOGIN_URL` | Sim | URL de login do provedor central | `https://auth.leandrosouza.info/login` |
| `NEXT_PUBLIC_AUTH_PROFILE_URL` | Sim | URL de perfil do provedor central | `https://auth.leandrosouza.info/perfil` |
| `NEXT_PUBLIC_APP_ID` | Sim | Identificador fixo | `balcao-app` |

## Estrutura

```
src/
  app/
    (main)/         # feed, busca, menu, localização (públicas e autenticadas)
    [id]/           # detalhe de anúncio
    anunciar/       # publicar anúncio (requer auth)
    meus-anuncios/  # gerenciar anúncios (requer auth)
    favoritos/      # anúncios salvos (requer auth)
    chat/           # inbox e threads de mensagens (requer auth)
    api/listings/   # route handler de busca
    layout.tsx / manifest.ts
  components/
    chat/           # inbox, thread, composer, header do participante
    favorites/      # coração e listagem de favoritos
    home/           # HomeTopBar, HomeSearchBar, HomeCategoryRow, PromoCarousel
    layout/         # PublicShell, BottomNav, MenuPageClient
    listings/       # ListingCard, ListingDetail, ListingForm, ImageCarousel
    search/         # SearchPageClient, SearchResultsList
    theme/          # ThemeProvider, ThemeToggleRow
    ui/             # EmptyState, ProfileAvatar, EmptyImagePlaceholder
  features/
    chat/           # queries, actions, display-name, validation
    favorites/      # queries, actions
    listings/       # queries, actions, validation, search-params, constants
    profile/        # queries, actions
  lib/
    auth.ts / auth-redirect.ts
    profile.ts      # campos próprios e PUBLIC_PROFILE_FIELDS (terceiros)
    storage.ts      # imagens de anúncio (bc-listing-images)
    chat-storage.ts # imagens de chat (bc-chat-images)
    image-compress.ts
    supabase/
  types/
    database.ts     # BcListing, BcConversation, BcMessage, etc.
  middleware.ts
scripts/
  generate-icons.mjs
  test-supabase.mjs
supabase/
  migrations/       # SQLs bc_* + 011 profiles (executar em ordem)
public/
  icons/
```

## Escopo

- Marketplace de anúncios com feed público e operações autenticadas.
- Favoritos (`/favoritos`) e chat (`/chat`, `/chat/[id]`) para usuários logados.
- Chat: texto e imagens, Realtime, uma thread por anúncio + comprador; nas telas de chat a barra de localização/notificações (`HomeTopBar`) fica oculta.
- Sem autenticação própria — login delegado ao provedor central (`AUTH_LOGIN_URL`).
- Tabelas Supabase próprias: prefixo `bc_`. Leitura de `profiles` de terceiros: apenas campos públicos (migration `011`).

## Testes locais

```bash
npm run icons          # gera PNGs a partir de icon.svg
npm run build          # build de produção
npm run lint           # ESLint
npm run test:supabase  # smoke test das tabelas bc_*
```
