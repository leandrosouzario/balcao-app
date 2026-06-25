import {
  LISTING_CATEGORIES,
  type ListingCategoryId,
} from '@/features/listings/constants'

export type ListingSearchFilters = {
  q?: string
  minPrice?: number
  maxPrice?: number
  category?: ListingCategoryId
  state_code?: string
  city_ibge_code?: number
}

const CATEGORY_IDS = new Set(
  LISTING_CATEGORIES.map((category) => category.id)
)

function parseOptionalNumber(value: string | undefined) {
  if (!value?.trim()) return undefined
  const parsed = Number(value)
  if (!Number.isFinite(parsed) || parsed < 0) return undefined
  return parsed
}

export function parseListingSearchParams(
  params: Record<string, string | string[] | undefined>
): ListingSearchFilters {
  const rawQ = typeof params.q === 'string' ? params.q.trim() : undefined
  const q = rawQ && rawQ.length > 0 ? rawQ.slice(0, 120) : undefined

  const minPrice = parseOptionalNumber(
    typeof params.minPrice === 'string' ? params.minPrice : undefined
  )
  const maxPrice = parseOptionalNumber(
    typeof params.maxPrice === 'string' ? params.maxPrice : undefined
  )

  const rawCategory =
    typeof params.category === 'string' ? params.category : undefined
  const category =
    rawCategory && CATEGORY_IDS.has(rawCategory as ListingCategoryId)
      ? (rawCategory as ListingCategoryId)
      : undefined

  const rawStateCode =
    typeof params.state_code === 'string' ? params.state_code.trim().toUpperCase() : undefined
  const state_code =
    rawStateCode && /^[A-Z]{2}$/.test(rawStateCode) ? rawStateCode : undefined

  const rawCityIbge =
    typeof params.city_ibge_code === 'string'
      ? params.city_ibge_code
      : undefined
  const city_ibge_code = rawCityIbge
    ? (() => {
        const parsed = Number(rawCityIbge)
        return Number.isInteger(parsed) && parsed > 0 ? parsed : undefined
      })()
    : undefined

  return {
    q,
    minPrice,
    maxPrice: maxPrice !== undefined && minPrice !== undefined && maxPrice < minPrice
      ? minPrice
      : maxPrice,
    category,
    state_code,
    city_ibge_code,
  }
}

export function hasActiveFilters(filters: ListingSearchFilters) {
  return Boolean(
    filters.q ||
      filters.category ||
      filters.minPrice !== undefined ||
      filters.maxPrice !== undefined
  )
}

export function buildBuscarPath(filters: ListingSearchFilters) {
  const params = new URLSearchParams()

  if (filters.q) params.set('q', filters.q)
  if (filters.minPrice !== undefined) {
    params.set('minPrice', String(filters.minPrice))
  }
  if (filters.maxPrice !== undefined) {
    params.set('maxPrice', String(filters.maxPrice))
  }
  if (filters.category) params.set('category', filters.category)

  const query = params.toString()
  return query ? `/buscar?${query}` : '/buscar'
}

export function parseInternalPath(value: string | undefined) {
  if (!value || !value.startsWith('/') || value.startsWith('//')) {
    return null
  }
  return value
}

export function parseReturnTo(value: string | undefined) {
  return parseInternalPath(value)
}

export function parseBuscarReturnTo(value: string | undefined) {
  const path = parseInternalPath(value)
  if (!path) return null
  if (path === '/buscar' || path.startsWith('/buscar?')) return path
  return null
}
