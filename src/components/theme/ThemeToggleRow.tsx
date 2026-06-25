'use client'

import { Moon, Sun } from 'lucide-react'
import { useTheme } from '@/components/theme/ThemeProvider'
import type { ThemePreference } from '@/lib/preferences'

export function ThemeToggleRow() {
  const { theme, setTheme, isPending } = useTheme()

  function selectTheme(nextTheme: ThemePreference) {
    if (nextTheme !== theme) {
      setTheme(nextTheme)
    }
  }

  return (
    <li className="px-4 py-3.5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-fg">Aparência</p>
          <p className="text-xs text-fg-muted">Preferência só neste app</p>
        </div>
        <div
          className="inline-flex rounded-xl bg-surface p-1 ring-1 ring-surface-border"
          role="group"
          aria-label="Tema do aplicativo"
        >
          <button
            type="button"
            disabled={isPending}
            onClick={() => selectTheme('light')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              theme === 'light'
                ? 'bg-surface-raised text-fg shadow-sm ring-1 ring-surface-border'
                : 'text-fg-muted hover:text-fg'
            }`}
            aria-pressed={theme === 'light'}
          >
            <Sun className="h-3.5 w-3.5" aria-hidden="true" />
            Claro
          </button>
          <button
            type="button"
            disabled={isPending}
            onClick={() => selectTheme('dark')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              theme === 'dark'
                ? 'bg-surface-raised text-fg shadow-sm ring-1 ring-surface-border'
                : 'text-fg-muted hover:text-fg'
            }`}
            aria-pressed={theme === 'dark'}
          >
            <Moon className="h-3.5 w-3.5" aria-hidden="true" />
            Escuro
          </button>
        </div>
      </div>
    </li>
  )
}
