-- Allow authenticated users to read public profile fields of other users.
-- Application queries must only select: id, display_name, avatar_url, created_at.

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'profiles'
      AND policyname = 'profiles_select_authenticated_public'
  ) THEN
    CREATE POLICY profiles_select_authenticated_public
      ON public.profiles
      FOR SELECT
      TO authenticated
      USING (true);
  END IF;
END
$$;

COMMENT ON POLICY profiles_select_authenticated_public ON public.profiles IS
  'Permite leitura de perfis por usuários autenticados. Campos sensíveis devem ser omitidos nas queries do app.';
