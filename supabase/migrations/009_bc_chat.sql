-- =============================================================================
-- Migration: Balcão Corporativo — chat (bc_conversations + bc_messages)
-- Execute no Supabase Studio → SQL Editor (após 008)
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1. Conversas (1 thread por anúncio + comprador)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.bc_conversations (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id  uuid        NOT NULL REFERENCES public.bc_listings (id) ON DELETE CASCADE,
  buyer_id    uuid        NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  seller_id   uuid        NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT bc_conversations_unique_listing_buyer UNIQUE (listing_id, buyer_id),
  CONSTRAINT bc_conversations_buyer_not_seller CHECK (buyer_id <> seller_id)
);

COMMENT ON TABLE public.bc_conversations IS
  'Threads de chat comprador-vendedor, uma por par (anúncio, comprador).';

CREATE INDEX IF NOT EXISTS bc_conversations_buyer_updated_idx
  ON public.bc_conversations (buyer_id, updated_at DESC);

CREATE INDEX IF NOT EXISTS bc_conversations_seller_updated_idx
  ON public.bc_conversations (seller_id, updated_at DESC);

CREATE INDEX IF NOT EXISTS bc_conversations_listing_id_idx
  ON public.bc_conversations (listing_id);

-- ---------------------------------------------------------------------------
-- 2. Mensagens
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.bc_messages (
  id                uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id   uuid        NOT NULL REFERENCES public.bc_conversations (id) ON DELETE CASCADE,
  sender_id         uuid        NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  message_type      text        NOT NULL CHECK (message_type IN ('text', 'image')),
  body              text,
  image_url         text,
  created_at        timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT bc_messages_has_content CHECK (
    (message_type = 'text' AND body IS NOT NULL AND char_length(trim(body)) > 0)
    OR (message_type = 'image' AND image_url IS NOT NULL)
  )
);

COMMENT ON TABLE public.bc_messages IS
  'Mensagens de chat. Texto ou imagem (URL no bucket bc-chat-images).';

CREATE INDEX IF NOT EXISTS bc_messages_conversation_created_idx
  ON public.bc_messages (conversation_id, created_at ASC);

CREATE INDEX IF NOT EXISTS bc_messages_sender_id_idx
  ON public.bc_messages (sender_id);

-- ---------------------------------------------------------------------------
-- 3. Leitura / não lidas
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.bc_conversation_reads (
  conversation_id   uuid        NOT NULL REFERENCES public.bc_conversations (id) ON DELETE CASCADE,
  user_id           uuid        NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  last_read_at      timestamptz NOT NULL DEFAULT now(),

  PRIMARY KEY (conversation_id, user_id)
);

-- ---------------------------------------------------------------------------
-- 4. Trigger updated_at na conversa ao inserir mensagem
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.bc_conversations_touch_on_message()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  UPDATE public.bc_conversations
  SET updated_at = NEW.created_at
  WHERE id = NEW.conversation_id;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS bc_messages_touch_conversation ON public.bc_messages;

CREATE TRIGGER bc_messages_touch_conversation
  AFTER INSERT ON public.bc_messages
  FOR EACH ROW
  EXECUTE FUNCTION public.bc_conversations_touch_on_message();

-- ---------------------------------------------------------------------------
-- 5. Helper — participante da conversa
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.bc_is_conversation_participant(
  p_conversation_id uuid,
  p_user_id uuid DEFAULT auth.uid()
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.bc_conversations c
    WHERE c.id = p_conversation_id
      AND (c.buyer_id = p_user_id OR c.seller_id = p_user_id)
  );
$$;

REVOKE ALL ON FUNCTION public.bc_is_conversation_participant(uuid, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.bc_is_conversation_participant(uuid, uuid) TO authenticated;

-- ---------------------------------------------------------------------------
-- 6. Realtime — publicar bc_messages
-- ---------------------------------------------------------------------------
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND schemaname = 'public'
      AND tablename = 'bc_messages'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.bc_messages;
  END IF;
END $$;

-- ---------------------------------------------------------------------------
-- 7. Row Level Security — bc_conversations
-- ---------------------------------------------------------------------------
ALTER TABLE public.bc_conversations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "bc_conversations_participant_select" ON public.bc_conversations;
DROP POLICY IF EXISTS "bc_conversations_buyer_insert" ON public.bc_conversations;

CREATE POLICY "bc_conversations_participant_select"
  ON public.bc_conversations
  FOR SELECT
  TO authenticated
  USING (buyer_id = auth.uid() OR seller_id = auth.uid());

CREATE POLICY "bc_conversations_buyer_insert"
  ON public.bc_conversations
  FOR INSERT
  TO authenticated
  WITH CHECK (
    buyer_id = auth.uid()
    AND buyer_id <> seller_id
    AND EXISTS (
      SELECT 1
      FROM public.bc_listings l
      WHERE l.id = listing_id
        AND l.user_id = seller_id
        AND l.status = 'active'
    )
  );

GRANT SELECT, INSERT ON public.bc_conversations TO authenticated;

-- ---------------------------------------------------------------------------
-- 8. Row Level Security — bc_messages
-- ---------------------------------------------------------------------------
ALTER TABLE public.bc_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "bc_messages_participant_select" ON public.bc_messages;
DROP POLICY IF EXISTS "bc_messages_participant_insert" ON public.bc_messages;

CREATE POLICY "bc_messages_participant_select"
  ON public.bc_messages
  FOR SELECT
  TO authenticated
  USING (public.bc_is_conversation_participant(conversation_id));

CREATE POLICY "bc_messages_participant_insert"
  ON public.bc_messages
  FOR INSERT
  TO authenticated
  WITH CHECK (
    sender_id = auth.uid()
    AND public.bc_is_conversation_participant(conversation_id)
  );

GRANT SELECT, INSERT ON public.bc_messages TO authenticated;

-- ---------------------------------------------------------------------------
-- 9. Row Level Security — bc_conversation_reads
-- ---------------------------------------------------------------------------
ALTER TABLE public.bc_conversation_reads ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "bc_conversation_reads_owner_select" ON public.bc_conversation_reads;
DROP POLICY IF EXISTS "bc_conversation_reads_owner_insert" ON public.bc_conversation_reads;
DROP POLICY IF EXISTS "bc_conversation_reads_owner_update" ON public.bc_conversation_reads;

CREATE POLICY "bc_conversation_reads_owner_select"
  ON public.bc_conversation_reads
  FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid()
    AND public.bc_is_conversation_participant(conversation_id)
  );

CREATE POLICY "bc_conversation_reads_owner_insert"
  ON public.bc_conversation_reads
  FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = auth.uid()
    AND public.bc_is_conversation_participant(conversation_id)
  );

CREATE POLICY "bc_conversation_reads_owner_update"
  ON public.bc_conversation_reads
  FOR UPDATE
  TO authenticated
  USING (
    user_id = auth.uid()
    AND public.bc_is_conversation_participant(conversation_id)
  )
  WITH CHECK (
    user_id = auth.uid()
    AND public.bc_is_conversation_participant(conversation_id)
  );

GRANT SELECT, INSERT, UPDATE ON public.bc_conversation_reads TO authenticated;

-- ---------------------------------------------------------------------------
-- 10. RLS complementar — bc_listings (participantes de chat)
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "bc_listings_conversation_read" ON public.bc_listings;

CREATE POLICY "bc_listings_conversation_read"
  ON public.bc_listings
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.bc_conversations c
      WHERE c.listing_id = bc_listings.id
        AND (c.buyer_id = auth.uid() OR c.seller_id = auth.uid())
    )
  );
