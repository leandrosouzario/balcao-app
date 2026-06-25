-- =============================================================================
-- Migration: categoria estática nos anúncios (filtro Fase 2)
-- Execute no Supabase Studio → SQL Editor (após 001_bc_foundation.sql)
-- =============================================================================

ALTER TABLE public.bc_listings
  ADD COLUMN IF NOT EXISTS category text;

COMMENT ON COLUMN public.bc_listings.category IS
  'Slug estático: eletronicos, moveis, veiculos, servicos, outros. Nullable no MVP.';

CREATE INDEX IF NOT EXISTS bc_listings_category_idx
  ON public.bc_listings (category)
  WHERE status = 'active';
