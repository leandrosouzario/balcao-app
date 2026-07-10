import { createClient } from '@/lib/supabase/server'
import { getOptionalUser } from '@/lib/auth'
import type { FavoriteListing } from '@/types/database'

export async function getFavoriteListingIds(): Promise<Set<string>> {
  const { supabase, user } = await getOptionalUser()

  if (!user) return new Set()

  const { data, error } = await supabase
    .from('bc_listing_favorites')
    .select('listing_id')
    .eq('user_id', user.id)

  if (error) {
    console.error('[getFavoriteListingIds]', error.message)
    return new Set()
  }

  return new Set((data ?? []).map((row) => row.listing_id))
}

export async function getFavoriteListings(): Promise<FavoriteListing[]> {
  const { supabase, user } = await getOptionalUser()

  if (!user) return []

  const { data: favorites, error: favoritesError } = await supabase
    .from('bc_listing_favorites')
    .select('listing_id, created_at')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (favoritesError) {
    console.error('[getFavoriteListings]', favoritesError.message)
    return []
  }

  if (!favorites?.length) return []

  const listingIds = favorites.map((row) => row.listing_id)

  const { data: listings, error: listingsError } = await supabase
    .from('bc_listings')
    .select('*')
    .in('id', listingIds)

  if (listingsError) {
    console.error('[getFavoriteListings:listings]', listingsError.message)
    return []
  }

  const listingsById = new Map(
    (listings ?? []).map((listing) => [listing.id, listing as FavoriteListing])
  )

  return favorites
    .map((favorite) => {
      const listing = listingsById.get(favorite.listing_id)
      if (!listing) return null
      return {
        ...listing,
        favorited_at: favorite.created_at,
      }
    })
    .filter((item): item is FavoriteListing => item !== null)
}
