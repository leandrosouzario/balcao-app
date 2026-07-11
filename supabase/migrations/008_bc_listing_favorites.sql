-- =============================================================================
-- Migration: Balcão Corporativo — favoritos (bc_listing_favorites)
-- Execute no Supabase Studio → SQL Editor (uma vez)
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1. Tabela de favoritos
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.bc_listing_favorites (
  user_id     uuid        NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  listing_id  uuid        NOT NULL REFERENCES public.bc_listings (id) ON DELETE CASCADE,
  created_at  timestamptz NOT NULL DEFAULT now(),

  PRIMARY KEY (user_id, listing_id)
);

COMMENT ON TABLE public.bc_listing_favorites IS
  'Anúncios salvos por usuário autenticado. Privado; um registro por par usuário+anúncio.';

-- ---------------------------------------------------------------------------
-- 2. Índices
-- ---------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS bc_listing_favorites_user_created_idx
  ON public.bc_listing_favorites (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS bc_listing_favorites_listing_id_idx
  ON public.bc_listing_favorites (listing_id);

-- ---------------------------------------------------------------------------
-- 3. Trigger — impede favoritar o próprio anúncio
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.bc_favorites_block_self()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  v_owner_id uuid;
BEGIN
  SELECT user_id INTO v_owner_id
  FROM public.bc_listings
  WHERE id = NEW.listing_id;

  IF v_owner_id IS NULL THEN
    RAISE EXCEPTION 'Anúncio não encontrado.';
  END IF;

  IF v_owner_id = NEW.user_id THEN
    RAISE EXCEPTION 'Não é possível favoritar o próprio anúncio.';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS bc_listing_favorites_block_self ON public.bc_listing_favorites;

CREATE TRIGGER bc_listing_favorites_block_self
  BEFORE INSERT ON public.bc_listing_favorites
  FOR EACH ROW
  EXECUTE FUNCTION public.bc_favorites_block_self();

-- ---------------------------------------------------------------------------
-- 4. Row Level Security — bc_listing_favorites
-- ---------------------------------------------------------------------------
ALTER TABLE public.bc_listing_favorites ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "bc_favorites_owner_select" ON public.bc_listing_favorites;
DROP POLICY IF EXISTS "bc_favorites_owner_insert" ON public.bc_listing_favorites;
DROP POLICY IF EXISTS "bc_favorites_owner_delete" ON public.bc_listing_favorites;

CREATE POLICY "bc_favorites_owner_select"
  ON public.bc_listing_favorites
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "bc_favorites_owner_insert"
  ON public.bc_listing_favorites
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "bc_favorites_owner_delete"
  ON public.bc_listing_favorites
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

GRANT SELECT, INSERT, DELETE ON public.bc_listing_favorites TO authenticated;

-- ---------------------------------------------------------------------------
-- 5. RLS complementar — bc_listings (ler favoritos vendidos/pausados)
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "bc_listings_favorited_read" ON public.bc_listings;

CREATE POLICY "bc_listings_favorited_read"
  ON public.bc_listings
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.bc_listing_favorites f
      WHERE f.listing_id = bc_listings.id
        AND f.user_id = auth.uid()
    )
  );
