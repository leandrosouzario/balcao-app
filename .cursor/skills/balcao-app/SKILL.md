---
name: balcao-app
description: >-
  Desenvolve o balcao-app (balcao.leandrosouza.info): marketplace interno,
  anúncios, busca, upload de imagens. TypeScript + Supabase SSR.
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
5. Documentar no README na seção "Migração do banco"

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

## Leitura de perfil do usuário

```typescript
import { getProfile } from '@/features/profile/queries'
const profile = await getProfile(supabase, user.id)
// profile.display_name, profile.avatar_url
```

## Upload de imagem

```typescript
import { uploadListingImage } from '@/lib/storage'
const url = await uploadListingImage(supabase, userId, file)
```

## Ícone PWA

Editar `public/icons/icon.svg` → rebuild Docker:
```bash
docker compose build --no-cache && docker compose up -d
```

Ver [AGENTS.md](../../AGENTS.md).
