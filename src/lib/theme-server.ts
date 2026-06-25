import { cookies } from 'next/headers'
import { getOwnProfile } from '@/features/profile/queries'
import {
  BALCAO_APP_ID,
  parseProfilePreferences,
  resolveAppTheme,
} from '@/lib/preferences'
import {
  DEFAULT_THEME,
  THEME_COOKIE_KEY,
  parseThemeCookie,
} from '@/lib/theme'
import type { ThemePreference } from '@/lib/preferences'

export async function getServerThemePreference(): Promise<ThemePreference> {
  const profile = await getOwnProfile()

  if (profile) {
    return resolveAppTheme(
      parseProfilePreferences(profile.preferences),
      BALCAO_APP_ID,
      DEFAULT_THEME
    )
  }

  const cookieStore = await cookies()
  return parseThemeCookie(cookieStore.get(THEME_COOKIE_KEY)?.value)
}
