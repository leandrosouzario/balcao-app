export const LOCATION_STORAGE_KEY = 'bc-location'
export const LOCATION_COOKIE_KEY = 'bc-location'

export type StoredLocation = {
  label: string
  state_code: string
  city_ibge_code: number | null
  city_name: string
}

export type LocationFilter = {
  state_code?: string
  city_ibge_code?: number
}

export const DEFAULT_LOCATION: StoredLocation = {
  label: 'Brasil',
  state_code: '',
  city_ibge_code: null,
  city_name: '',
}

export function formatLocationLabel(cityName: string, stateCode: string): string {
  if (cityName && stateCode) return `${cityName} - ${stateCode}`
  if (stateCode) return stateCode
  if (cityName) return cityName
  return 'Brasil'
}

export function formatListingLocation(cityName: string, stateCode: string): string {
  return formatLocationLabel(cityName, stateCode)
}

export function toLocationFilter(location: StoredLocation): LocationFilter {
  if (!location.state_code) return {}
  if (location.city_ibge_code) {
    return {
      state_code: location.state_code,
      city_ibge_code: location.city_ibge_code,
    }
  }
  return { state_code: location.state_code }
}

function parseStoredLocationRaw(raw: string | null | undefined): StoredLocation | null {
  if (!raw) return null

  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>
    if (!parsed || typeof parsed !== 'object') return null

    if (typeof parsed.label === 'string' && typeof parsed.state_code === 'string') {
      return {
        label: parsed.label,
        state_code: parsed.state_code,
        city_ibge_code:
          typeof parsed.city_ibge_code === 'number' ? parsed.city_ibge_code : null,
        city_name: typeof parsed.city_name === 'string' ? parsed.city_name : '',
      }
    }

    // Legacy format: { label, uf, city }
    if (typeof parsed.label === 'string' && typeof parsed.uf === 'string') {
      return {
        label: parsed.label,
        state_code: parsed.uf,
        city_ibge_code: null,
        city_name: typeof parsed.city === 'string' ? parsed.city : '',
      }
    }
  } catch {
    // ignore
  }

  return null
}

export function readStoredLocation(): StoredLocation {
  if (typeof window === 'undefined') return DEFAULT_LOCATION
  return parseStoredLocationRaw(localStorage.getItem(LOCATION_STORAGE_KEY)) ?? DEFAULT_LOCATION
}

export function writeStoredLocation(location: StoredLocation) {
  persistLocationPreference(location)
}

export function syncLocationCookieFromStorage() {
  if (typeof window === 'undefined') return
  persistLocationPreference(readStoredLocation())
}

function persistLocationPreference(location: StoredLocation) {
  const payload = JSON.stringify(location)
  localStorage.setItem(LOCATION_STORAGE_KEY, payload)

  if (typeof document !== 'undefined') {
    document.cookie = `${LOCATION_COOKIE_KEY}=${encodeURIComponent(payload)}; path=/; max-age=31536000; SameSite=Lax`
  }
}

export function parseLocationCookie(raw: string | undefined): StoredLocation {
  if (!raw) return DEFAULT_LOCATION

  try {
    const decoded = decodeURIComponent(raw)
    return parseStoredLocationRaw(decoded) ?? DEFAULT_LOCATION
  } catch {
    return DEFAULT_LOCATION
  }
}
