-- Search with unaccent, ranking, pagination, and featured listings

CREATE EXTENSION IF NOT EXISTS unaccent;

CREATE OR REPLACE FUNCTION public.bc_search_listings(
  p_query text DEFAULT NULL,
  p_min_price numeric DEFAULT NULL,
  p_max_price numeric DEFAULT NULL,
  p_category text DEFAULT NULL,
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

CREATE OR REPLACE FUNCTION public.bc_get_featured_listings(p_limit integer DEFAULT 8)
RETURNS SETOF public.bc_listings
LANGUAGE sql
STABLE
AS $$
  SELECT l.*
  FROM public.bc_listings l
  WHERE l.status = 'active'
  ORDER BY random()
  LIMIT p_limit;
$$;

GRANT EXECUTE ON FUNCTION public.bc_search_listings TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.bc_get_featured_listings TO anon, authenticated;
