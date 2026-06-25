import type { SupabaseClient } from '@supabase/supabase-js'

export type BrazilState = {
  code: string
  name: string
}

export type BrazilCity = {
  ibge_code: number
  name: string
}

export const BRAZIL_COUNTRY_CODE = 'BR'

export function isBrazilCountry(countryCode: string | null | undefined) {
  return countryCode === BRAZIL_COUNTRY_CODE
}

export async function fetchBrazilStates(
  supabase: SupabaseClient
): Promise<BrazilState[]> {
  const { data, error } = await supabase
    .from('brazil_states')
    .select('code, name')
    .order('name')

  if (error) throw error
  return data ?? []
}

export async function fetchBrazilCitiesByState(
  supabase: SupabaseClient,
  stateCode: string
): Promise<BrazilCity[]> {
  if (!stateCode) return []

  const { data, error } = await supabase
    .from('brazil_cities')
    .select('ibge_code, name')
    .eq('state_code', stateCode)
    .order('name')

  if (error) throw error
  return data ?? []
}
