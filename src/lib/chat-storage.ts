import type { SupabaseClient } from '@supabase/supabase-js'
import { CHAT_IMAGES_BUCKET } from '@/features/chat/constants'

export async function uploadChatImage(
  supabase: SupabaseClient,
  conversationId: string,
  messageId: string,
  file: File
): Promise<{ path: string; error?: string }> {
  const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg'
  const safeExt = ['jpg', 'jpeg', 'png', 'webp'].includes(extension)
    ? extension === 'jpeg'
      ? 'jpg'
      : extension
    : 'jpg'

  const path = `${conversationId}/${messageId}/${crypto.randomUUID()}.${safeExt}`
  const buffer = Buffer.from(await file.arrayBuffer())

  const { error } = await supabase.storage.from(CHAT_IMAGES_BUCKET).upload(path, buffer, {
    contentType: file.type || 'image/jpeg',
    upsert: false,
  })

  if (error) {
    return { path: '', error: error.message }
  }

  return { path }
}
