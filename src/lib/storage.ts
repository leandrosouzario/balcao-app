import type { SupabaseClient } from '@supabase/supabase-js'
import {
  LISTING_IMAGES_BUCKET,
  MAX_LISTING_IMAGES,
} from '@/features/listings/constants'
import {
  ALLOWED_IMAGE_TYPES,
  getListingImagePublicUrl,
} from '@/features/listings/validation'

export async function uploadListingImages(
  supabase: SupabaseClient,
  userId: string,
  listingId: string,
  files: File[],
  existingCount = 0
): Promise<{ urls: string[]; error?: string }> {
  if (existingCount + files.length > MAX_LISTING_IMAGES) {
    return { urls: [], error: `Máximo de ${MAX_LISTING_IMAGES} imagens.` }
  }

  const urls: string[] = []

  for (const file of files) {
    const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg'
    const safeExt = ['jpg', 'jpeg', 'png', 'webp'].includes(extension)
      ? extension === 'jpeg'
        ? 'jpg'
        : extension
      : 'jpg'

    const path = `${userId}/${listingId}/${crypto.randomUUID()}.${safeExt}`
    const buffer = Buffer.from(await file.arrayBuffer())

    const { error } = await supabase.storage
      .from(LISTING_IMAGES_BUCKET)
      .upload(path, buffer, {
        contentType: ALLOWED_IMAGE_TYPES.includes(
          file.type as (typeof ALLOWED_IMAGE_TYPES)[number]
        )
          ? file.type
          : 'image/jpeg',
        upsert: false,
      })

    if (error) {
      return { urls: [], error: error.message }
    }

    urls.push(getListingImagePublicUrl(path))
  }

  return { urls }
}

export async function deleteListingImages(
  supabase: SupabaseClient,
  paths: string[]
) {
  if (paths.length === 0) return

  await supabase.storage.from(LISTING_IMAGES_BUCKET).remove(paths)
}
