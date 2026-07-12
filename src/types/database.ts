export type ListingStatus = 'active' | 'sold' | 'paused'

export type BcOrganization = {
  id: string
  name: string
  is_private: boolean
  created_at: string
}

export type BcListing = {
  id: string
  user_id: string
  organization_id: string | null
  title: string
  description: string | null
  price: number
  images: string[]
  status: ListingStatus
  category: string | null
  state_code: string
  city_ibge_code: number
  city_name: string
  workplace_location: string | null
  created_at: string
  updated_at: string
}

export type BcListingInsert = Omit<
  BcListing,
  'id' | 'created_at' | 'updated_at'
> & {
  id?: string
  created_at?: string
  updated_at?: string
}

export type BcListingUpdate = Partial<
  Omit<BcListing, 'id' | 'user_id' | 'created_at'>
>

export type BcListingFavorite = {
  user_id: string
  listing_id: string
  created_at: string
}

export type FavoriteListing = BcListing & {
  favorited_at: string
}

export type MessageType = 'text' | 'image'

export type BcConversation = {
  id: string
  listing_id: string
  buyer_id: string
  seller_id: string
  created_at: string
  updated_at: string
}

export type BcMessage = {
  id: string
  conversation_id: string
  sender_id: string
  message_type: MessageType
  body: string | null
  image_url: string | null
  created_at: string
}

export type BcConversationRead = {
  conversation_id: string
  user_id: string
  last_read_at: string
}

export type ConversationPreview = BcConversation & {
  listing: Pick<
    BcListing,
    'id' | 'title' | 'price' | 'images' | 'status' | 'user_id'
  >
  last_message: Pick<
    BcMessage,
    'id' | 'body' | 'message_type' | 'image_url' | 'sender_id' | 'created_at'
  > | null
  unread_count: number
  other_user_id: string
  other_user_display_name: string
}
