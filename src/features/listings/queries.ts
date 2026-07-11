import { createClient } from '@/lib/supabase/server'
import { getOptionalUser } from '@/lib/auth'
import type { ListingSearchFilters } from '@/features/listings/search-params'
import type { LocationFilter } from '@/lib/location'
import type { BcListing } from '@/types/database'

function escapeIlike(value: string) {
  return value.replace(/[%_\\]/g, '\\$&')
}

export async function getActiveListings(
  filters: ListingSearchFilters = {}
): Promise<BcListing[]> {
  const supabase = await createClient()

  let query = supabase
    .from('bc_listings')
    .select('*')
    .eq('status', 'active')
    .order('created_at', { ascending: false })

  if (filters.q) {
    const term = escapeIlike(filters.q)
    query = query.or(`title.ilike.%${term}%,description.ilike.%${term}%`)
  }

  if (filters.minPrice !== undefined) {
    query = query.gte('price', filters.minPrice)
  }

  if (filters.maxPrice !== undefined) {
    query = query.lte('price', filters.maxPrice)
  }

  if (filters.category) {
    query = query.eq('category', filters.category)
  }

  const { data, error } = await query

  if (error) {
    console.error('[getActiveListings]', error.message)
    return []
  }

  return (data ?? []) as BcListing[]
}

export async function getListingById(id: string): Promise<BcListing | null> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('bc_listings')
    .select('*')
    .eq('id', id)
    .maybeSingle()

  if (error) {
    console.error('[getListingById]', error.message)
    return null
  }

  if (!data || data.status !== 'active') {
    return null
  }

  return data as BcListing
}

export async function getViewableListingById(
  id: string
): Promise<BcListing | null> {
  const { supabase } = await getOptionalUser()

  const { data, error } = await supabase
    .from('bc_listings')
    .select('*')
    .eq('id', id)
    .maybeSingle()

  if (error) {
    console.error('[getViewableListingById]', error.message)
    return null
  }

  return (data as BcListing | null) ?? null
}

export async function getMyListings(): Promise<BcListing[]> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return []

  const { data, error } = await supabase
    .from('bc_listings')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('[getMyListings]', error.message)
    return []
  }

  return (data ?? []) as BcListing[]
}

export async function getFeaturedListings(
  limit = 8,
  location: LocationFilter = {}
): Promise<BcListing[]> {
  const supabase = await createClient()

  const { data, error } = await supabase.rpc('bc_get_featured_listings', {
    p_limit: limit,
    p_state_code: location.state_code ?? null,
    p_city_ibge_code: location.city_ibge_code ?? null,
  })

  if (error) {
    console.error('[getFeaturedListings]', error.message)
    return []
  }

  return (data ?? []) as BcListing[]
}

export type SearchListingsParams = ListingSearchFilters & {
  offset?: number
  pageSize?: number
}

export async function searchListings(
  params: SearchListingsParams = {}
): Promise<BcListing[]> {
  const supabase = await createClient()
  const { offset = 0, pageSize = 10, ...filters } = params

  const { data, error } = await supabase.rpc('bc_search_listings', {
    p_query: filters.q ?? null,
    p_min_price: filters.minPrice ?? null,
    p_max_price: filters.maxPrice ?? null,
    p_category: filters.category ?? null,
    p_state_code: filters.state_code ?? null,
    p_city_ibge_code: filters.city_ibge_code ?? null,
    p_limit: pageSize,
    p_offset: offset,
  })

  if (error) {
    console.error('[searchListings]', error.message)
    return []
  }

  return (data ?? []) as BcListing[]
}

export async function getOwnedListing(id: string): Promise<BcListing | null> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  const { data, error } = await supabase
    .from('bc_listings')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .maybeSingle()

  if (error) {
    console.error('[getOwnedListing]', error.message)
    return null
  }

  return (data as BcListing | null) ?? null
}
