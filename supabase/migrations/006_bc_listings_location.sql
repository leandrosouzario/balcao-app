-- Listing location (UF + IBGE city) + geo filters on search/featured RPCs
-- Prerequisite: brazil_states, brazil_cities from nextjs-landing migrations

ALTER TABLE public.bc_listings
  ADD COLUMN IF NOT EXISTS state_code char(2),
  ADD COLUMN IF NOT EXISTS city_ibge_code integer,
  ADD COLUMN IF NOT EXISTS city_name text;

UPDATE public.bc_listings
SET
  state_code = 'RJ',
  city_ibge_code = 3304557,
  city_name = 'Rio de Janeiro'
WHERE state_code IS NULL
   OR city_ibge_code IS NULL
   OR city_name IS NULL;

ALTER TABLE public.bc_listings
  ALTER COLUMN state_code SET NOT NULL,
  ALTER COLUMN city_ibge_code SET NOT NULL,
  ALTER COLUMN city_name SET NOT NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'bc_listings_state_code_fkey'
  ) THEN
    ALTER TABLE public.bc_listings
      ADD CONSTRAINT bc_listings_state_code_fkey
      FOREIGN KEY (state_code) REFERENCES public.brazil_states (code);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'bc_listings_city_ibge_code_fkey'
  ) THEN
    ALTER TABLE public.bc_listings
      ADD CONSTRAINT bc_listings_city_ibge_code_fkey
      FOREIGN KEY (city_ibge_code) REFERENCES public.brazil_cities (ibge_code);
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS bc_listings_location_idx
  ON public.bc_listings (state_code, city_ibge_code);

-- New parameters require dropping the old overloads first (CREATE OR REPLACE
-- would keep both signatures and break GRANT).
DROP FUNCTION IF EXISTS public.bc_search_listings(
  text, numeric, numeric, text, integer, integer
);
DROP FUNCTION IF EXISTS public.bc_search_listings(
  text, numeric, numeric, text, text, integer, integer, integer
);
DROP FUNCTION IF EXISTS public.bc_get_featured_listings(integer);
DROP FUNCTION IF EXISTS public.bc_get_featured_listings(integer, text, integer);

CREATE OR REPLACE FUNCTION public.bc_search_listings(
  p_query text DEFAULT NULL,
  p_min_price numeric DEFAULT NULL,
  p_max_price numeric DEFAULT NULL,
  p_category text DEFAULT NULL,
  p_state_code text DEFAULT NULL,
  p_city_ibge_code integer DEFAULT NULL,
  p_limit integer DEFAULT 10,
  p_offset integer DEFAULT 0
)
RETURNS SETOF public.bc_listings
LANGUAGE sql
STABLE
AS $$
  SELECT l.*
  FROM public.bc_listings l
  WHERE l.status = 'active'
    AND (p_min_price IS NULL OR l.price >= p_min_price)
    AND (p_max_price IS NULL OR l.price <= p_max_price)
    AND (p_category IS NULL OR l.category = p_category)
    AND (
      p_state_code IS NULL
      OR trim(p_state_code) = ''
      OR l.state_code = trim(p_state_code)
    )
    AND (
      p_city_ibge_code IS NULL
      OR l.city_ibge_code = p_city_ibge_code
    )
    AND (
      p_query IS NULL
      OR trim(p_query) = ''
      OR unaccent(lower(l.title)) ILIKE unaccent(lower('%' || trim(p_query) || '%'))
      OR unaccent(lower(coalesce(l.description, ''))) ILIKE unaccent(lower('%' || trim(p_query) || '%'))
    )
  ORDER BY
    CASE
      WHEN p_query IS NULL OR trim(p_query) = '' THEN 0
      WHEN unaccent(lower(l.title)) ILIKE unaccent(lower('%' || trim(p_query) || '%')) THEN 0
      ELSE 1
    END,
    l.created_at DESC
  LIMIT p_limit
  OFFSET p_offset;
$$;

CREATE OR REPLACE FUNCTION public.bc_get_featured_listings(
  p_limit integer DEFAULT 8,
  p_state_code text DEFAULT NULL,
  p_city_ibge_code integer DEFAULT NULL
)
RETURNS SETOF public.bc_listings
LANGUAGE sql
STABLE
AS $$
  SELECT l.*
  FROM public.bc_listings l
  WHERE l.status = 'active'
    AND (
      p_state_code IS NULL
      OR trim(p_state_code) = ''
      OR l.state_code = trim(p_state_code)
    )
    AND (
      p_city_ibge_code IS NULL
      OR l.city_ibge_code = p_city_ibge_code
    )
  ORDER BY random()
  LIMIT p_limit;
$$;

GRANT EXECUTE ON FUNCTION public.bc_search_listings(
  text, numeric, numeric, text, text, integer, integer, integer
) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.bc_get_featured_listings(
  integer, text, integer
) TO anon, authenticated;
