import { createClient } from '@/lib/supabase/server'
import { getOptionalUser } from '@/lib/auth'
import { CHAT_MESSAGES_PAGE_SIZE } from '@/features/chat/constants'
import { resolveProfileDisplayName } from '@/features/chat/display-name'
import { PUBLIC_PROFILE_FIELDS, type PublicUserProfile } from '@/lib/profile'
import type {
  BcConversation,
  BcListing,
  BcMessage,
  ConversationPreview,
} from '@/types/database'

function getOtherUserId(conversation: BcConversation, currentUserId: string) {
  return conversation.buyer_id === currentUserId
    ? conversation.seller_id
    : conversation.buyer_id
}

async function getPublicProfileById(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string
): Promise<PublicUserProfile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select(PUBLIC_PROFILE_FIELDS)
    .eq('id', userId)
    .maybeSingle()

  if (error) {
    console.error('[getPublicProfileById]', error.message)
    return null
  }

  return (data as PublicUserProfile | null) ?? null
}

export async function getConversationById(
  conversationId: string
): Promise<BcConversation | null> {
  const { supabase, user } = await getOptionalUser()
  if (!user) return null

  const { data, error } = await supabase
    .from('bc_conversations')
    .select('*')
    .eq('id', conversationId)
    .maybeSingle()

  if (error) {
    console.error('[getConversationById]', error.message)
    return null
  }

  return (data as BcConversation | null) ?? null
}

export async function getConversationWithListing(conversationId: string): Promise<{
  conversation: BcConversation
  listing: BcListing
  otherParticipant: PublicUserProfile
} | null> {
  const { supabase, user } = await getOptionalUser()
  if (!user) return null

  const conversation = await getConversationById(conversationId)
  if (!conversation) return null

  const { data: listing, error } = await supabase
    .from('bc_listings')
    .select('*')
    .eq('id', conversation.listing_id)
    .maybeSingle()

  if (error || !listing) {
    console.error('[getConversationWithListing]', error?.message)
    return null
  }

  const otherUserId = getOtherUserId(conversation, user.id)
  const otherProfile =
    (await getPublicProfileById(supabase, otherUserId)) ?? {
      id: otherUserId,
      display_name: null,
      avatar_url: null,
      created_at: conversation.created_at,
    }

  return {
    conversation,
    listing: listing as BcListing,
    otherParticipant: otherProfile,
  }
}

export async function getConversationMessages(
  conversationId: string,
  options: { before?: string; limit?: number } = {}
): Promise<BcMessage[]> {
  const { supabase, user } = await getOptionalUser()
  if (!user) return []

  const limit = options.limit ?? CHAT_MESSAGES_PAGE_SIZE

  let query = supabase
    .from('bc_messages')
    .select('*')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: false })
    .limit(limit)

  if (options.before) {
    query = query.lt('created_at', options.before)
  }

  const { data, error } = await query

  if (error) {
    console.error('[getConversationMessages]', error.message)
    return []
  }

  return ((data ?? []) as BcMessage[]).reverse()
}

async function countUnreadForConversation(
  supabase: Awaited<ReturnType<typeof createClient>>,
  conversationId: string,
  userId: string,
  lastReadAt: string | null
): Promise<number> {
  let query = supabase
    .from('bc_messages')
    .select('id', { count: 'exact', head: true })
    .eq('conversation_id', conversationId)
    .neq('sender_id', userId)

  if (lastReadAt) {
    query = query.gt('created_at', lastReadAt)
  }

  const { count, error } = await query

  if (error) {
    console.error('[countUnreadForConversation]', error.message)
    return 0
  }

  return count ?? 0
}

export async function getConversationPreviews(): Promise<ConversationPreview[]> {
  const { supabase, user } = await getOptionalUser()
  if (!user) return []

  const { data: conversations, error } = await supabase
    .from('bc_conversations')
    .select('*')
    .or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`)
    .order('updated_at', { ascending: false })

  if (error) {
    console.error('[getConversationPreviews]', error.message)
    return []
  }

  if (!conversations?.length) return []

  const conversationIds = conversations.map((item) => item.id)
  const listingIds = conversations.map((item) => item.listing_id)

  const { data: listings } = await supabase
    .from('bc_listings')
    .select('id, title, price, images, status, user_id')
    .in('id', listingIds)

  const listingsById = new Map(
    (listings ?? []).map((listing) => [listing.id, listing])
  )

  const { data: reads } = await supabase
    .from('bc_conversation_reads')
    .select('conversation_id, last_read_at')
    .eq('user_id', user.id)
    .in('conversation_id', conversationIds)

  const readsByConversation = new Map(
    (reads ?? []).map((read) => [read.conversation_id, read.last_read_at as string])
  )

  const otherUserIds = [
    ...new Set(
      (conversations as BcConversation[]).map((conversation) =>
        getOtherUserId(conversation, user.id)
      )
    ),
  ]

  const { data: profiles } = await supabase
    .from('profiles')
    .select(PUBLIC_PROFILE_FIELDS)
    .in('id', otherUserIds)

  const profilesById = new Map(
    (profiles ?? []).map((profile) => [profile.id, profile as PublicUserProfile])
  )

  const previews: ConversationPreview[] = []

  for (const conversation of conversations as BcConversation[]) {
    const listing = listingsById.get(conversation.listing_id)
    if (!listing) continue

    const { data: lastMessages } = await supabase
      .from('bc_messages')
      .select('id, body, message_type, image_url, sender_id, created_at')
      .eq('conversation_id', conversation.id)
      .order('created_at', { ascending: false })
      .limit(1)

    const lastMessage = (lastMessages?.[0] as ConversationPreview['last_message']) ?? null
    const lastReadAt = readsByConversation.get(conversation.id) ?? null
    const unreadCount = await countUnreadForConversation(
      supabase,
      conversation.id,
      user.id,
      lastReadAt
    )

    previews.push({
      ...conversation,
      listing: listing as ConversationPreview['listing'],
      last_message: lastMessage,
      unread_count: unreadCount,
      other_user_id: getOtherUserId(conversation, user.id),
      other_user_display_name: resolveProfileDisplayName(
        profilesById.get(getOtherUserId(conversation, user.id))
      ),
    })
  }

  return previews
}

export async function getTotalUnreadCount(): Promise<number> {
  const previews = await getConversationPreviews()
  return previews.reduce((sum, item) => sum + item.unread_count, 0)
}

export async function findConversationForListing(
  listingId: string,
  buyerId: string
): Promise<BcConversation | null> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('bc_conversations')
    .select('*')
    .eq('listing_id', listingId)
    .eq('buyer_id', buyerId)
    .maybeSingle()

  if (error) {
    console.error('[findConversationForListing]', error.message)
    return null
  }

  return (data as BcConversation | null) ?? null
}
