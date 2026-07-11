export const PROFILE_FIELDS =
  'id, email, display_name, avatar_url, phone, country_code, state_code, city_ibge_code, city_name, preferences, updated_at'

/** Campos públicos de perfil — únicos permitidos em queries de terceiros. */
export const PUBLIC_PROFILE_FIELDS = 'id, display_name, avatar_url, created_at'

export type PublicUserProfile = {
  id: string
  display_name: string | null
  avatar_url: string | null
  created_at: string
}

export type UserProfile = {
  id: string
  email: string
  display_name: string | null
  avatar_url: string | null
  phone: string | null
  country_code: string | null
  state_code: string | null
  city_ibge_code: number | null
  city_name: string | null
  preferences: unknown
  updated_at: string
}

export const BRAZIL_COUNTRY_CODE = 'BR'

export function isBrazilCountry(countryCode: string | null | undefined) {
  return countryCode === BRAZIL_COUNTRY_CODE
}

export function isProfileLocationComplete(profile: UserProfile | null | undefined) {
  return (
    isBrazilCountry(profile?.country_code) &&
    Boolean(profile?.state_code) &&
    Boolean(profile?.city_ibge_code)
  )
}

/** BR with UF+city required; non-BR blocked for now. */
export function canPublishListing(profile: UserProfile | null | undefined) {
  if (!isBrazilCountry(profile?.country_code)) return false
  return isProfileLocationComplete(profile)
}

export function getProfileUrl() {
  return (
    process.env.NEXT_PUBLIC_AUTH_PROFILE_URL ??
    'https://auth.leandrosouza.info/perfil'
  )
}

export type ListingPublishBlockReason = 'incomplete_location' | 'non_brazil'

export function getListingPublishBlockReason(
  profile: UserProfile | null | undefined
): ListingPublishBlockReason | null {
  if (!profile) return 'incomplete_location'
  if (!isBrazilCountry(profile.country_code)) return 'non_brazil'
  if (!isProfileLocationComplete(profile)) return 'incomplete_location'
  return null
}
