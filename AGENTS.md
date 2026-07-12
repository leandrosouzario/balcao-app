# Balcão Corporativo — Agent Guide

Marketplace interno (estilo OLX) para compra e venda entre usuários do ecossistema em `https://balcao.leandrosouza.info`.

## Escopo

- Feed público de anúncios (`/`)
- Busca por título, categoria e localização (`/buscar`)
- Detalhe de anúncio (`/[id]`)
- Publicar anúncio (`/anunciar`) — requer auth
- Meus anúncios (`/meus-anuncios`) — requer auth
- Favoritos (`/favoritos`) — requer auth
- Chat (`/chat`, `/chat/[id]`) — requer auth; mensagens em tempo real; **sem** `HomeTopBar`
- Menu, ajuda, sobre, notificações (`/menu`)
- Localização do usuário (`/localizacao`)

**Fora de escopo:** autenticação própria, tabela `profiles` (exceto leitura), lógica de outras apps.

## Stack

Next.js 16 · React 18 · Tailwind · **TypeScript** · Supabase SSR · Lucide React · porta **3030** · Docker `3030:3030`

## Estrutura

```
src/
  app/
    (main)/         # rotas públicas e autenticadas (feed, buscar, menu, localizacao)
    [id]/           # detalhe de anúncio
    anunciar/       # formulário de publicação (requer auth)
    meus-anuncios/  # listagem do usuário (requer auth)
    favoritos/      # anúncios salvos (requer auth)
    chat/           # inbox e threads de mensagens (requer auth)
    api/listings/   # route handler de busca
    layout.tsx      # root layout com metadata PWA + ThemeProvider
    manifest.ts     # Web App Manifest
  components/
    chat/           # ChatInboxList, ChatThreadClient, ChatParticipantHeader, etc.
    favorites/      # FavoritesProvider, FavoriteButton
    home/           # HomeTopBar, HomeSearchBar, HomeCategoryRow, PromoCarousel, AppFooter
    layout/         # PublicShell, PublicHeader, BottomNav, MenuPageClient, LocationPickerClient
    listings/       # ListingCard, ListingDetail, ListingForm, ImageCarousel, etc.
    search/         # SearchPageClient, SearchResultsList, etc.
    theme/          # ThemeProvider, ThemeToggleRow
    ui/             # EmptyState, ProfileAvatar, EmptyImagePlaceholder
  features/
    chat/           # queries.ts, actions.ts, display-name.ts, validation.ts, constants.ts
    favorites/      # queries.ts, actions.ts
    listings/       # queries.ts, actions.ts, validation.ts, search-params.ts, constants.ts
    profile/        # queries.ts, actions.ts
  lib/
    auth.ts         # requireUser(), getOptionalUser()
    auth-redirect.ts  # buildLoginRedirectUrl()
    profile.ts      # PROFILE_FIELDS (próprio) e PUBLIC_PROFILE_FIELDS (terceiros)
    chat-storage.ts # upload de imagens para bucket bc-chat-images
    image-compress.ts # compressão client-side antes do upload de chat
    preferences.ts
    location.ts / location-server.ts / brazil-locations.ts
    storage.ts      # upload de imagens para bucket bc-listing-images
    supabase/       # client.ts, server.ts, middleware.ts, cookie-options.ts
    pwa-icons.ts
  types/
    database.ts     # BcListing, BcOrganization, ListingStatus
  middleware.ts     # protege /anunciar, /meus-anuncios, /favoritos e /chat
scripts/
  generate-icons.mjs
supabase/
  migrations/       # SQLs das tabelas bc_* (executar na ordem numérica)
public/
  icons/
```

## Modelo de dados (Supabase)

Tabelas no schema `public`, prefixo `bc_`:

| Tabela | Descrição |
|---|---|
| `bc_organizations` | Escopos/tenants (MVP usa registro padrão "Comunidade Aberta") |
| `bc_listings` | Anúncios do marketplace |
| `bc_listing_favorites` | Anúncios salvos por usuário (favoritos) |
| `bc_conversations` | Threads de chat (1 por anúncio + comprador) |
| `bc_messages` | Mensagens de texto/imagem |
| `bc_conversation_reads` | Cursor de leitura / não lidas |

Tabelas compartilhadas (não modificar aqui):

| Tabela | Dono | Uso |
|---|---|---|
| `public.profiles` | auth-app | Leitura de campos públicos de terceiros (chat, etc.) — ver abaixo |

**Leitura de `profiles` de terceiros:** a migration `011_bc_profiles_public_read.sql` adiciona política RLS `profiles_select_authenticated_public` (qualquer usuário autenticado pode ler linhas de perfil). As queries desta app **devem** usar apenas `PUBLIC_PROFILE_FIELDS` de `src/lib/profile.ts`:

```
id, display_name, avatar_url, created_at
```

Nunca selecionar `email`, `phone`, `preferences` etc. em queries de terceiros.

### Migrations (ordem obrigatória)

```
001_bc_foundation.sql
002_bc_listings_category.sql
003_bc_listing_images_storage.sql
004_bc_listings_seed_100.sql    (opcional — dados de teste)
005_bc_search_unaccent.sql
006_bc_listings_location.sql
007_profiles_preferences.sql
008_bc_listing_favorites.sql
009_bc_chat.sql
010_bc_chat_images_storage.sql
011_bc_profiles_public_read.sql
```

## Autenticação

- **Sem login próprio.** Delega ao provedor central de auth (`NEXT_PUBLIC_AUTH_LOGIN_URL`).
- `src/lib/auth.ts` → `requireUser()` para rotas que exigem sessão, `getOptionalUser()` para rotas mistas.
- `src/lib/auth-redirect.ts` → `buildLoginRedirectUrl()` constrói URL de redirect com `next` absoluto.
- Cookies de sessão no domínio `.leandrosouza.info`.
- **`NEXT_PUBLIC_AUTH_PROFILE_URL`** aponta para página de perfil do provedor central.
- **`NEXT_PUBLIC_APP_ID`** = `balcao-app` — identifica o app no ecossistema.

## Variáveis de ambiente

| Variável | Obrigatória | Descrição |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Sim | `https://balcao.leandrosouza.info` |
| `NEXT_PUBLIC_SUPABASE_URL` | Sim | URL do Supabase self-hosted |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Sim | Chave anon do Supabase |
| `NEXT_PUBLIC_AUTH_LOGIN_URL` | Sim | URL de login do provedor central |
| `NEXT_PUBLIC_AUTH_PROFILE_URL` | Sim | URL de perfil do provedor central |
| `NEXT_PUBLIC_APP_ID` | Sim | Identificador fixo: `balcao-app` |

## Convenções de código

- TypeScript obrigatório. Sem `.js`/`.jsx` fora de configs.
- Novas tabelas Supabase: prefixo `bc_`, migration SQL em `supabase/migrations/`.
- Rotas públicas podem ser acessadas sem sessão (feed, detalhe, busca).
- Rotas protegidas (`/anunciar`, `/meus-anuncios`, `/favoritos`, `/chat`) usam `requireUser()`.
- Imports com alias `@/`; Server Components por padrão.
- Upload de imagens de anúncio: bucket `bc-listing-images` via `src/lib/storage.ts`.
- Upload de imagens de chat: bucket `bc-chat-images` via `src/lib/chat-storage.ts`.

## Chat

Rotas protegidas: `/chat` (inbox) e `/chat/[id]` (thread). Uma conversa por par `(listing_id, buyer_id)`; só o comprador inicia.

**Layout nas rotas de chat:**
- `PublicShell` com `showTopBar={false}` — oculta `HomeTopBar` (estado + notificações); demais telas mantêm a barra.
- Inbox (`ChatInboxList`): foto do **produto** (`ListingImage`), nome do interlocutor em destaque, título do anúncio, preview da última mensagem, horário inteligente (`formatChatInboxTime`).
- Thread (`ChatThreadClient`): topo fixo com `ChatParticipantHeader` (voltar, avatar, nome, “Cadastrado desde {Mês} de {Ano}”) + `ChatListingHeader` (link para o anúncio); mensagens rolam no meio; `ChatComposer` fixo embaixo.
- Avatar sem foto: `ProfileAvatar` → `EmptyImagePlaceholder` (tarja diagonal). Produto sem foto: `ListingImage` (ícone).

**Dados do interlocutor:** `getConversationPreviews()` e `getConversationWithListing()` buscam `profiles` via `PUBLIC_PROFILE_FIELDS`. Nome exibido com `resolveProfileDisplayName()` (`src/features/chat/display-name.ts`); fallback `"Colega"` só se `display_name` estiver vazio.

**Realtime:** `ChatProvider` (badge na `BottomNav`) + canal Supabase por thread.

## Deploy

```bash
docker compose build --no-cache
docker compose up -d
```

Cloudflare Tunnel: `balcao.leandrosouza.info` → host `:3030`

## Apps do ecossistema

| App | URL | Relação |
|---|---|---|
| Hub | `https://hub.leandrosouza.info` | Catálogo público; lista o balcão |
| Auth | `https://auth.leandrosouza.info` | Provedor de auth; dono de `profiles` |
| Gym | `https://gym.leandrosouza.info` | App irmã, mesmo Supabase |
| PC | `https://pc.leandrosouza.info` | Painel de controle do servidor (admin only) |
| Supabase | `https://supabase.leandrosouza.info` | Backend compartilhado |

## Git

`git@github.com:leandrosouzario/balcao-app.git` · branch `main`
