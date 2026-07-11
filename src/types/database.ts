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
