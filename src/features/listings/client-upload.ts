'use client'

import { createClient } from '@/lib/supabase/client'
import { LISTING_IMAGES_BUCKET } from '@/features/listings/constants'
import { getListingImagePublicUrl } from '@/features/listings/validation'

export async function uploadListingImagesFromBrowser(
  userId: string,
  listingId: string,
  files: File[]
): Promise<{ urls: string[]; error?: string }> {
  const supabase = createClient()
  const urls: string[] = []

  for (const file of files) {
    const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg'
    const safeExt = ['jpg', 'jpeg', 'png', 'webp'].includes(extension)
      ? extension === 'jpeg'
        ? 'jpg'
        : extension
      : 'jpg'

    const path = `${userId}/${listingId}/${crypto.randomUUID()}.${safeExt}`

    const { error } = await supabase.storage
      .from(LISTING_IMAGES_BUCKET)
      .upload(path, file, {
        contentType: file.type || 'image/jpeg',
        upsert: false,
      })

    if (error) {
      return { urls: [], error: error.message }
    }

    urls.push(getListingImagePublicUrl(path))
  }

  return { urls }
}
