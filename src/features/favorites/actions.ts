'use server'

import { revalidatePath } from 'next/cache'
import { requireUser } from '@/lib/auth'

export type FavoriteActionResult = {
  error?: string
  favorited?: boolean
}

export async function toggleFavorite(
  listingId: string
): Promise<FavoriteActionResult> {
  const { supabase, user } = await requireUser()

  const { data: listing, error: listingError } = await supabase
    .from('bc_listings')
    .select('id, user_id, status')
    .eq('id', listingId)
    .maybeSingle()

  if (listingError || !listing) {
    return { error: 'Anúncio não encontrado.' }
  }

  const { data: existing, error: existingError } = await supabase
    .from('bc_listing_favorites')
    .select('listing_id')
    .eq('user_id', user.id)
    .eq('listing_id', listingId)
    .maybeSingle()

  if (existingError) {
    return { error: existingError.message }
  }

  if (existing) {
    const { error: deleteError } = await supabase
      .from('bc_listing_favorites')
      .delete()
      .eq('user_id', user.id)
      .eq('listing_id', listingId)

    if (deleteError) {
      return { error: deleteError.message }
    }

    revalidateFavorites(listingId)
    return { favorited: false }
  }

  if (listing.user_id === user.id) {
    return { error: 'Não é possível favoritar o próprio anúncio.' }
  }

  if (listing.status !== 'active') {
    return { error: 'Só é possível favoritar anúncios ativos.' }
  }

  const { error: insertError } = await supabase
    .from('bc_listing_favorites')
    .insert({
      user_id: user.id,
      listing_id: listingId,
    })

  if (insertError) {
    return { error: insertError.message }
  }

  revalidateFavorites(listingId)
  return { favorited: true }
}

function revalidateFavorites(listingId: string) {
  revalidatePath('/favoritos')
  revalidatePath('/')
  revalidatePath('/buscar')
  revalidatePath(`/${listingId}`)
}
