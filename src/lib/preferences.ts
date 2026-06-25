export type ThemePreference = 'light' | 'dark'

export type ProfilePreferences = {
  theme?: ThemePreference
  apps?: Partial<Record<string, ThemePreference>>
}

export const DEFAULT_PROFILE_PREFERENCES: ProfilePreferences = {
  theme: 'light',
  apps: {},
}

export const BALCAO_APP_ID =
  process.env.NEXT_PUBLIC_APP_ID ?? 'balcao-app'

export function parseProfilePreferences(
  value: unknown
): ProfilePreferences {
  if (!value || typeof value !== 'object') {
    return { ...DEFAULT_PROFILE_PREFERENCES, apps: {} }
  }

  const raw = value as Record<string, unknown>
  const theme = raw.theme === 'dark' ? 'dark' : 'light'
  const apps: Partial<Record<string, ThemePreference>> = {}

  if (raw.apps && typeof raw.apps === 'object') {
    for (const [key, appTheme] of Object.entries(
      raw.apps as Record<string, unknown>
    )) {
      if (appTheme === 'light' || appTheme === 'dark') {
        apps[key] = appTheme
      }
    }
  }

  return { theme, apps }
}

export function resolveAppTheme(
  preferences: ProfilePreferences | null | undefined,
  appId: string = BALCAO_APP_ID,
  appFallback: ThemePreference = 'light'
): ThemePreference {
  return preferences?.apps?.[appId] ?? preferences?.theme ?? appFallback
}

export function buildAppThemePreferencesUpdate(
  current: ProfilePreferences | null | undefined,
  appId: string,
  theme: ThemePreference
): ProfilePreferences {
  const base = parseProfilePreferences(current)

  return {
    theme: base.theme ?? 'light',
    apps: {
      ...base.apps,
      [appId]: theme,
    },
  }
}
