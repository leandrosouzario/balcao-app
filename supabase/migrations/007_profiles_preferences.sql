-- User preferences (theme global + per-app overrides) on shared profiles table

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS preferences jsonb NOT NULL
  DEFAULT '{"theme":"light","apps":{}}'::jsonb;

COMMENT ON COLUMN public.profiles.preferences IS
  'Preferências da conta. theme: default global; apps: overrides por produto (ex. balcao-app).';
