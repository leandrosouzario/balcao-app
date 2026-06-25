'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireUser } from '@/lib/auth'
import { deleteListingImages } from '@/lib/storage'
import { DEFAULT_ORGANIZATION_ID } from '@/features/listings/constants'
import { getOwnProfile } from '@/features/profile/queries'
import {
  canPublishListing,
  getListingPublishBlockReason,
} from '@/lib/profile'
import {
  parseListingForm,
  storagePathFromPublicUrl,
} from '@/features/listings/validation'
import type { ListingStatus } from '@/types/database'

export type ActionResult = {
  error?: string
  listingId?: string
}

async function removeUnusedImages(
  supabase: Awaited<ReturnType<typeof requireUser>>['supabase'],
  previousUrls: string[],
  nextUrls: string[]
) {
  const nextSet = new Set(nextUrls)
  const pathsToDelete = previousUrls
    .filter((url) => !nextSet.has(url))
    .map((url) => storagePathFromPublicUrl(url))
    .filter((path): path is string => Boolean(path))

  await deleteListingImages(supabase, pathsToDelete)
}

export async function createListingDraft(
  formData: FormData
): Promise<ActionResult> {
  const { supabase, user } = await requireUser()
  const profile = await getOwnProfile()

  if (!canPublishListing(profile)) {
    const reason = getListingPublishBlockReason(profile)
    if (reason === 'non_brazil') {
      return {
        error:
          'Publicação disponível apenas para perfis com país Brasil no momento.',
      }
    }
    return {
      error: 'Complete UF e cidade no seu perfil antes de publicar anúncios.',
    }
  }

  const parsed = parseListingForm(formData)

  if (parsed.error || !parsed.data) {
    return { error: parsed.error ?? 'Dados inválidos.' }
  }

  const { data: listing, error: insertError } = await supabase
    .from('bc_listings')
    .insert({
      user_id: user.id,
      organization_id: DEFAULT_ORGANIZATION_ID,
      title: parsed.data.title,
      description: parsed.data.description,
      price: parsed.data.price,
      category: parsed.data.category,
      workplace_location: parsed.data.workplace_location,
      state_code: profile!.state_code!,
      city_ibge_code: profile!.city_ibge_code!,
      city_name: profile!.city_name!,
      images: [],
      status: 'active',
    })
    .select('id')
    .single()

  if (insertError || !listing) {
    return { error: insertError?.message ?? 'Não foi possível criar o anúncio.' }
  }

  return { listingId: listing.id }
}

export async function updateListingDraft(
  listingId: string,
  formData: FormData
): Promise<ActionResult> {
  const { supabase, user } = await requireUser()
  const parsed = parseListingForm(formData)

  if (parsed.error || !parsed.data) {
    return { error: parsed.error ?? 'Dados inválidos.' }
  }

  const { error } = await supabase
    .from('bc_listings')
    .update({
      title: parsed.data.title,
      description: parsed.data.description,
      price: parsed.data.price,
      category: parsed.data.category,
      workplace_location: parsed.data.workplace_location,
    })
    .eq('id', listingId)
    .eq('user_id', user.id)

  if (error) {
    return { error: error.message }
  }

  return { listingId }
}

export async function saveListingImages(
  listingId: string,
  imageUrls: string[]
): Promise<ActionResult> {
  const { supabase, user } = await requireUser()

  if (imageUrls.length > 8) {
    return { error: 'Máximo de 8 imagens por anúncio.' }
  }

  const { data: existing, error: fetchError } = await supabase
    .from('bc_listings')
    .select('id, user_id, images')
    .eq('id', listingId)
    .eq('user_id', user.id)
    .maybeSingle()

  if (fetchError || !existing) {
    return { error: 'Anúncio não encontrado ou sem permissão.' }
  }

  const { error: updateError } = await supabase
    .from('bc_listings')
    .update({ images: imageUrls })
    .eq('id', listingId)
    .eq('user_id', user.id)

  if (updateError) {
    return { error: updateError.message }
  }

  await removeUnusedImages(supabase, existing.images ?? [], imageUrls)

  revalidatePath('/')
  revalidatePath('/meus-anuncios')
  revalidatePath(`/${listingId}`)
  redirect('/meus-anuncios')
}

export async function deleteListingDraft(listingId: string): Promise<void> {
  const { supabase, user } = await requireUser()
  await supabase
    .from('bc_listings')
    .delete()
    .eq('id', listingId)
    .eq('user_id', user.id)
}

export async function updateListingStatus(
  listingId: string,
  status: ListingStatus
): Promise<ActionResult> {
  const { supabase, user } = await requireUser()

  if (!['active', 'paused', 'sold'].includes(status)) {
    return { error: 'Status inválido.' }
  }

  const { error } = await supabase
    .from('bc_listings')
    .update({ status })
    .eq('id', listingId)
    .eq('user_id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/')
  revalidatePath('/meus-anuncios')
  revalidatePath(`/${listingId}`)

  return {}
}
