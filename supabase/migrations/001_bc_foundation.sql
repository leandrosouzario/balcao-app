-- =============================================================================
-- Migration: Balcão Corporativo — fundação (bc_organizations + bc_listings)
-- Execute no Supabase Studio → SQL Editor (uma vez)
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1. Extensões
-- ---------------------------------------------------------------------------
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ---------------------------------------------------------------------------
-- 2. Tabela de escopos / tenants (multitenant oculto no MVP)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.bc_organizations (
  id          uuid        PRIMARY KEY,
  name        text        NOT NULL,
  is_private  boolean     NOT NULL DEFAULT false,
  created_at  timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.bc_organizations IS
  'Escopos de isolamento por empresa. MVP usa registro padrão "Comunidade Aberta".';

-- Registro padrão do MVP (modo livre)
INSERT INTO public.bc_organizations (id, name, is_private)
VALUES (
  '00000000-0000-0000-0000-000000000000',
  'Comunidade Aberta',
  false
)
ON CONFLICT (id) DO UPDATE SET
  name       = EXCLUDED.name,
  is_private = EXCLUDED.is_private;

-- ---------------------------------------------------------------------------
-- 3. Tabela de anúncios
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.bc_listings (
  id                  uuid           PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id             uuid           NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  organization_id     uuid           REFERENCES public.bc_organizations (id) ON DELETE SET NULL,
  title               text           NOT NULL,
  description         text,
  price               numeric(12, 2) NOT NULL CHECK (price >= 0),
  images              text[]         NOT NULL DEFAULT '{}',
  status              text           NOT NULL DEFAULT 'active'
                        CHECK (status IN ('active', 'sold', 'paused')),
  workplace_location  text,
  created_at          timestamptz    NOT NULL DEFAULT now(),
  updated_at          timestamptz    NOT NULL DEFAULT now(),

  CONSTRAINT bc_listings_title_not_empty CHECK (char_length(trim(title)) > 0)
);

COMMENT ON TABLE public.bc_listings IS
  'Anúncios do marketplace corporativo. Leitura pública; mutações restritas ao dono.';

COMMENT ON COLUMN public.bc_listings.organization_id IS
  'NULL ou ID padrão no MVP. Futuro: RLS estrito por tenant.';

COMMENT ON COLUMN public.bc_listings.images IS
  'URLs públicas das imagens no bucket bc-listing-images (Fase 3).';

-- ---------------------------------------------------------------------------
-- 4. Índices
-- ---------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS bc_listings_user_id_idx
  ON public.bc_listings (user_id);

CREATE INDEX IF NOT EXISTS bc_listings_organization_id_idx
  ON public.bc_listings (organization_id);

CREATE INDEX IF NOT EXISTS bc_listings_created_at_idx
  ON public.bc_listings (created_at DESC);

CREATE INDEX IF NOT EXISTS bc_listings_active_feed_idx
  ON public.bc_listings (created_at DESC)
  WHERE status = 'active';

-- Busca por título (Fase 2): considerar pg_trgm ou tsvector em migração futura.

-- ---------------------------------------------------------------------------
-- 5. Trigger updated_at
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.bc_set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS bc_listings_set_updated_at ON public.bc_listings;

CREATE TRIGGER bc_listings_set_updated_at
  BEFORE UPDATE ON public.bc_listings
  FOR EACH ROW
  EXECUTE FUNCTION public.bc_set_updated_at();

-- ---------------------------------------------------------------------------
-- 6. Row Level Security — bc_organizations
-- ---------------------------------------------------------------------------
ALTER TABLE public.bc_organizations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "bc_organizations_public_read" ON public.bc_organizations;

-- Leitura pública (feed precisa resolver nome do escopo no futuro)
CREATE POLICY "bc_organizations_public_read"
  ON public.bc_organizations
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Sem políticas de INSERT/UPDATE/DELETE para roles de app.
-- Gestão de tenants ficará restrita ao service_role / rotas admin (Fase 6).

GRANT SELECT ON public.bc_organizations TO anon, authenticated;

-- ---------------------------------------------------------------------------
-- 7. Row Level Security — bc_listings
-- ---------------------------------------------------------------------------
ALTER TABLE public.bc_listings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "bc_listings_public_read" ON public.bc_listings;
DROP POLICY IF EXISTS "bc_listings_owner_insert" ON public.bc_listings;
DROP POLICY IF EXISTS "bc_listings_owner_update" ON public.bc_listings;
DROP POLICY IF EXISTS "bc_listings_owner_delete" ON public.bc_listings;

-- Leitura pública: apenas anúncios ativos (feed, busca, detalhe).
-- Donos autenticados também veem os próprios pausados/vendidos (meus-anuncios).
CREATE POLICY "bc_listings_public_read"
  ON public.bc_listings
  FOR SELECT
  TO anon, authenticated
  USING (
    status = 'active'
    OR (auth.uid() IS NOT NULL AND auth.uid() = user_id)
  );

-- Mutações apenas pelo dono do anúncio
CREATE POLICY "bc_listings_owner_insert"
  ON public.bc_listings
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "bc_listings_owner_update"
  ON public.bc_listings
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "bc_listings_owner_delete"
  ON public.bc_listings
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

GRANT SELECT ON public.bc_listings TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.bc_listings TO authenticated;
