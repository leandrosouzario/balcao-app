-- =============================================================================
-- Migration: Balcão Corporativo — bucket bc-chat-images
-- Execute no Supabase Studio → SQL Editor (após 009)
-- =============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'bc-chat-images',
  'bc-chat-images',
  false,
  3145728,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Path: {conversation_id}/{message_id}/{uuid}.ext
-- Leitura restrita a participantes da conversa.

DROP POLICY IF EXISTS "bc_chat_images_participant_read" ON storage.objects;
DROP POLICY IF EXISTS "bc_chat_images_sender_insert" ON storage.objects;
DROP POLICY IF EXISTS "bc_chat_images_sender_delete" ON storage.objects;

CREATE POLICY "bc_chat_images_participant_read"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'bc-chat-images'
    AND public.bc_is_conversation_participant(
      ((storage.foldername(name))[1])::uuid
    )
  );

CREATE POLICY "bc_chat_images_sender_insert"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'bc-chat-images'
    AND public.bc_is_conversation_participant(
      ((storage.foldername(name))[1])::uuid
    )
    AND (storage.foldername(name))[2] IS NOT NULL
  );

CREATE POLICY "bc_chat_images_sender_delete"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'bc-chat-images'
    AND public.bc_is_conversation_participant(
      ((storage.foldername(name))[1])::uuid
    )
  );
