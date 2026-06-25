import type { ThemePreference } from '@/lib/preferences'

export const THEME_STORAGE_KEY = 'bc-theme'
export const THEME_COOKIE_KEY = 'bc-theme'

export const DEFAULT_THEME: ThemePreference = 'light'

export type { ThemePreference }

export function isThemePreference(value: string | null | undefined): value is ThemePreference {
  return value === 'light' || value === 'dark'
}

export function readStoredTheme(): ThemePreference {
  if (typeof window === 'undefined') return DEFAULT_THEME

  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY)
    if (isThemePreference(raw)) return raw
  } catch {
    // ignore
  }

  return DEFAULT_THEME
}

export function parseThemeCookie(raw: string | undefined): ThemePreference {
  if (isThemePreference(raw)) return raw
  return DEFAULT_THEME
}

export function applyThemeClass(theme: ThemePreference) {
  if (typeof document === 'undefined') return

  document.documentElement.classList.toggle('dark', theme === 'dark')
  document.documentElement.style.colorScheme = theme

  const themeColor = theme === 'dark' ? '#0a0a0b' : '#fafafa'
  let meta = document.querySelector('meta[name="theme-color"]')

  if (!meta) {
    meta = document.createElement('meta')
    meta.setAttribute('name', 'theme-color')
    document.head.appendChild(meta)
  }

  meta.setAttribute('content', themeColor)
}

export function persistThemePreference(theme: ThemePreference) {
  localStorage.setItem(THEME_STORAGE_KEY, theme)
  document.cookie = `${THEME_COOKIE_KEY}=${theme}; path=/; max-age=31536000; SameSite=Lax`
  applyThemeClass(theme)
}

export const themeInitScript = `(function(){try{var t=document.cookie.match(/(?:^|; )bc-theme=(light|dark)/);var theme=t? t[1]:'light';var root=document.documentElement;root.classList.toggle('dark',theme==='dark');root.style.colorScheme=theme;}catch(e){}})();`
