'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useTransition,
} from 'react'
import { createClient } from '@/lib/supabase/client'
import { updateAppTheme } from '@/features/profile/actions'
import {
  BALCAO_APP_ID,
  parseProfilePreferences,
  resolveAppTheme,
  type ThemePreference,
} from '@/lib/preferences'
import {
  applyThemeClass,
  persistThemePreference,
  readStoredTheme,
} from '@/lib/theme'

type ThemeContextValue = {
  theme: ThemePreference
  setTheme: (theme: ThemePreference) => void
  isPending: boolean
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

type ThemeProviderProps = {
  children: React.ReactNode
  initialTheme: ThemePreference
}

export function ThemeProvider({ children, initialTheme }: ThemeProviderProps) {
  const [theme, setThemeState] = useState<ThemePreference>(initialTheme)
  const [isPending, startTransition] = useTransition()

  useEffect(() => {
    applyThemeClass(theme)
  }, [theme])

  useEffect(() => {
    let cancelled = false

    async function syncFromProfile() {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user || cancelled) return

      const { data: profile } = await supabase
        .from('profiles')
        .select('preferences')
        .eq('id', user.id)
        .maybeSingle()

      if (cancelled || !profile) return

      const resolved = resolveAppTheme(
        parseProfilePreferences(profile.preferences),
        BALCAO_APP_ID,
        readStoredTheme()
      )

      setThemeState(resolved)
      persistThemePreference(resolved)
    }

    void syncFromProfile()

    return () => {
      cancelled = true
    }
  }, [])

  const setTheme = useCallback((nextTheme: ThemePreference) => {
    setThemeState(nextTheme)
    persistThemePreference(nextTheme)

    startTransition(async () => {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) return

      await updateAppTheme(nextTheme)
    })
  }, [])

  const value = useMemo(
    () => ({ theme, setTheme, isPending }),
    [isPending, setTheme, theme]
  )

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider')
  }
  return context
}
