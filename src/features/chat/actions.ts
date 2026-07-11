'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireUser } from '@/lib/auth'
import { uploadChatImage } from '@/lib/chat-storage'
import { findConversationForListing } from '@/features/chat/queries'
import { validateChatMessageBody } from '@/features/chat/validation'

export type ChatActionResult = {
  error?: string
  conversationId?: string
  messageId?: string
}

export async function startConversation(
  listingId: string
): Promise<ChatActionResult> {
  const { supabase, user } = await requireUser()

  const { data: listing, error: listingError } = await supabase
    .from('bc_listings')
    .select('id, user_id, status')
    .eq('id', listingId)
    .maybeSingle()

  if (listingError || !listing) {
    return { error: 'Anúncio não encontrado.' }
  }

  if (listing.user_id === user.id) {
    return { error: 'Você não pode conversar no seu próprio anúncio.' }
  }

  if (listing.status !== 'active') {
    return { error: 'Só é possível iniciar chat em anúncios ativos.' }
  }

  const existing = await findConversationForListing(listingId, user.id)
  if (existing) {
    return { conversationId: existing.id }
  }

  const { data: created, error: insertError } = await supabase
    .from('bc_conversations')
    .insert({
      listing_id: listingId,
      buyer_id: user.id,
      seller_id: listing.user_id,
    })
    .select('id')
    .single()

  if (insertError || !created) {
    if (insertError?.code === '23505') {
      const retry = await findConversationForListing(listingId, user.id)
      if (retry) return { conversationId: retry.id }
    }
    return { error: insertError?.message ?? 'Não foi possível iniciar a conversa.' }
  }

  revalidateChatPaths(created.id)
  return { conversationId: created.id }
}

export async function startConversationAndRedirect(
  listingId: string
): Promise<void> {
  const result = await startConversation(listingId)

  if (result.error || !result.conversationId) {
    redirect(`/${listingId}?chatError=${encodeURIComponent(result.error ?? 'Erro')}`)
  }

  redirect(`/chat/${result.conversationId}`)
}

export async function sendTextMessage(
  conversationId: string,
  body: string
): Promise<ChatActionResult> {
  const validationError = validateChatMessageBody(body)
  if (validationError) {
    return { error: validationError }
  }

  const { supabase, user } = await requireUser()

  const { data: message, error } = await supabase
    .from('bc_messages')
    .insert({
      conversation_id: conversationId,
      sender_id: user.id,
      message_type: 'text',
      body: body.trim(),
    })
    .select('id')
    .single()

  if (error || !message) {
    return { error: error?.message ?? 'Não foi possível enviar a mensagem.' }
  }

  revalidateChatPaths(conversationId)
  return { messageId: message.id }
}

export async function sendImageMessage(
  conversationId: string,
  formData: FormData
): Promise<ChatActionResult> {
  const { supabase, user } = await requireUser()
  const file = formData.get('image')

  if (!(file instanceof File) || file.size === 0) {
    return { error: 'Selecione uma imagem.' }
  }

  const messageId = crypto.randomUUID()

  const { path, error: uploadError } = await uploadChatImage(
    supabase,
    conversationId,
    messageId,
    file
  )

  if (uploadError || !path) {
    return { error: uploadError ?? 'Falha no upload da imagem.' }
  }

  const { data: message, error } = await supabase
    .from('bc_messages')
    .insert({
      id: messageId,
      conversation_id: conversationId,
      sender_id: user.id,
      message_type: 'image',
      image_url: path,
    })
    .select('id')
    .single()

  if (error || !message) {
    return { error: error?.message ?? 'Não foi possível enviar a imagem.' }
  }

  revalidateChatPaths(conversationId)
  return { messageId: message.id }
}

export async function markConversationAsRead(
  conversationId: string
): Promise<ChatActionResult> {
  const { supabase, user } = await requireUser()
  const now = new Date().toISOString()

  const { error } = await supabase.from('bc_conversation_reads').upsert(
    {
      conversation_id: conversationId,
      user_id: user.id,
      last_read_at: now,
    },
    { onConflict: 'conversation_id,user_id' }
  )

  if (error) {
    return { error: error.message }
  }

  revalidateChatPaths(conversationId)
  return {}
}

function revalidateChatPaths(conversationId: string) {
  revalidatePath('/chat')
  revalidatePath(`/chat/${conversationId}`)
}
