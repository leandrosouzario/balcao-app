import { cookies } from 'next/headers'
import {
  DEFAULT_LOCATION,
  LOCATION_COOKIE_KEY,
  parseLocationCookie,
  toLocationFilter,
  type LocationFilter,
  type StoredLocation,
} from '@/lib/location'

export async function getServerLocationPreference(): Promise<StoredLocation> {
  const cookieStore = await cookies()
  const raw = cookieStore.get(LOCATION_COOKIE_KEY)?.value
  return parseLocationCookie(raw)
}

export async function getServerLocationFilter(): Promise<LocationFilter> {
  return toLocationFilter(await getServerLocationPreference())
}
