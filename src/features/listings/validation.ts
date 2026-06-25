import {
  LISTING_CATEGORIES,
  LISTING_IMAGES_BUCKET,
  type ListingCategoryId,
} from '@/features/listings/constants'

export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const

export function getListingImagePublicUrl(path: string) {
  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, '')
  return `${baseUrl}/storage/v1/object/public/${LISTING_IMAGES_BUCKET}/${path}`
}

export function storagePathFromPublicUrl(url: string): string | null {
  const marker = `/storage/v1/object/public/${LISTING_IMAGES_BUCKET}/`
  const index = url.indexOf(marker)
  if (index === -1) return null
  return decodeURIComponent(url.slice(index + marker.length))
}

export function parseExistingImages(raw: FormDataEntryValue | null): string[] {
  if (typeof raw !== 'string' || !raw.trim()) return []

  try {
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed.filter((item): item is string => typeof item === 'string')
  } catch {
    return []
  }
}

export type ListingFormValues = {
  title: string
  description: string | null
  price: number
  category: ListingCategoryId | null
  workplace_location: string | null
}

const CATEGORY_IDS = new Set(
  LISTING_CATEGORIES.map((category) => category.id)
)

export function parseListingForm(formData: FormData):
  | { data: ListingFormValues; error?: undefined }
  | { data?: undefined; error: string } {
  const title = String(formData.get('title') ?? '').trim()
  const descriptionRaw = String(formData.get('description') ?? '').trim()
  const priceRaw = String(formData.get('price') ?? '').trim()
  const categoryRaw = String(formData.get('category') ?? '').trim()
  const workplaceLocation = String(formData.get('workplace_location') ?? '').trim()

  if (title.length < 3) {
    return { error: 'Informe um título com pelo menos 3 caracteres.' }
  }

  if (title.length > 120) {
    return { error: 'O título deve ter no máximo 120 caracteres.' }
  }

  const price = Number(priceRaw.replace(',', '.'))
  if (!Number.isFinite(price) || price < 0) {
    return { error: 'Informe um preço válido.' }
  }

  const category =
    categoryRaw && CATEGORY_IDS.has(categoryRaw as ListingCategoryId)
      ? (categoryRaw as ListingCategoryId)
      : null

  return {
    data: {
      title,
      description: descriptionRaw || null,
      price,
      category,
      workplace_location: workplaceLocation || null,
    },
  }
}

export function getImageFiles(formData: FormData): File[] {
  return formData
    .getAll('images')
    .filter((entry): entry is File => entry instanceof File && entry.size > 0)
}

export function validateImageFiles(files: File[]): string | null {
  if (files.length > 8) {
    return 'Envie no máximo 8 imagens por anúncio.'
  }

  for (const file of files) {
    if (file.size > 5 * 1024 * 1024) {
      return 'Cada imagem deve ter no máximo 5 MB.'
    }

    if (!ALLOWED_IMAGE_TYPES.includes(file.type as (typeof ALLOWED_IMAGE_TYPES)[number])) {
      return 'Use imagens JPG, PNG ou WebP.'
    }
  }

  return null
}
