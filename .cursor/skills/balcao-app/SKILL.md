---
name: balcao-app
description: >-
  Desenvolve o balcao-app (balcao.leandrosouza.info): marketplace interno,
  anúncios, busca, favoritos, chat, upload de imagens. TypeScript + Supabase SSR.
---

# Balcão Corporativo

## Novo campo em BcListing

1. Adicionar coluna na migration mais recente (ou criar nova em `supabase/migrations/`)
2. Atualizar tipo `BcListing` em `src/types/database.ts`
3. Atualizar `BcListingInsert` / `BcListingUpdate` conforme necessário
4. Ajustar `src/components/listings/ListingForm.tsx` (formulário)
5. Ajustar `src/components/listings/ListingDetail.tsx` (exibição)

## Nova migration Supabase

1. Criar `supabase/migrations/<próximo_número>_bc_<descricao>.sql`
2. Nomear tabelas com prefixo `bc_`
3. Sempre habilitar RLS e criar políticas adequadas
4. Executar no Supabase Studio → SQL Editor
5. Documentar no README na seção "Migração do banco" e em AGENTS.md

Políticas em tabelas compartilhadas (`profiles`): só adicionar RLS de leitura; não alterar colunas. Ex.: `011_bc_profiles_public_read.sql`.

## Novo filtro de busca

1. Adicionar parâmetro em `src/features/listings/search-params.ts`
2. Aplicar filtro em `src/features/listings/queries.ts`
3. Ajustar UI em `src/components/search/SearchPageClient.tsx`

## Rota protegida (requer auth)

```typescript
// src/app/nova-rota/page.tsx
import { requireUser } from '@/lib/auth'

export default async function NovaRotaPage() {
  const { supabase, user } = await requireUser()
  // ...
}
```

Rotas de chat: usar `PublicShell` com `showTopBar={false}` para ocultar `HomeTopBar`.

## Leitura de perfil do usuário logado

```typescript
import { getOwnProfile } from '@/features/profile/queries'

const profile = await getOwnProfile()
// profile.display_name, profile.avatar_url (PROFILE_FIELDS)
```

## Leitura de perfil de terceiros (chat, etc.)

```typescript
import { PUBLIC_PROFILE_FIELDS } from '@/lib/profile'

const { data } = await supabase
  .from('profiles')
  .select(PUBLIC_PROFILE_FIELDS)
  .eq('id', otherUserId)
  .maybeSingle()
// id, display_name, avatar_url, created_at — nunca email/phone/preferences
```

Requer migration `011_bc_profiles_public_read.sql`. Nome para UI: `resolveProfileDisplayName()` em `src/features/chat/display-name.ts`.

## Upload de imagem de anúncio

```typescript
import { uploadListingImages } from '@/lib/storage'
```

## Upload de imagem de chat

```typescript
import { uploadChatImage } from '@/lib/chat-storage'
// comprimir antes: src/lib/image-compress.ts
```

## Ícone PWA

Editar `public/icons/icon.svg` → rebuild Docker:
```bash
docker compose build --no-cache && docker compose up -d
```

Ver [AGENTS.md](../../AGENTS.md).
