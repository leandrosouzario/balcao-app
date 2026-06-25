'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ChevronRight, Bell } from 'lucide-react'
import {
  DEFAULT_LOCATION,
  readStoredLocation,
  syncLocationCookieFromStorage,
  type StoredLocation,
} from '@/lib/location'

export function HomeTopBar() {
  const pathname = usePathname()
  const [location, setLocation] = useState<StoredLocation>(DEFAULT_LOCATION)

  useEffect(() => {
    syncLocationCookieFromStorage()
    setLocation(readStoredLocation())

    function onStorage() {
      setLocation(readStoredLocation())
    }

    window.addEventListener('storage', onStorage)
    window.addEventListener('bc-location-updated', onStorage)
    return () => {
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('bc-location-updated', onStorage)
    }
  }, [])

  const locationHref = `/localizacao?returnTo=${encodeURIComponent(pathname)}`

  return (
    <header className="sticky top-0 z-30 border-b border-surface-border/80 bg-surface/95 pt-[env(safe-area-inset-top)] backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link
          href={locationHref}
          className="inline-flex min-w-0 items-center gap-0.5 text-sm font-semibold text-fg"
        >
          <span className="truncate">{location.label}</span>
          <ChevronRight className="h-4 w-4 shrink-0 text-fg-muted" aria-hidden="true" />
        </Link>

        <Link
          href="/notificacoes"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-fg-muted transition hover:bg-surface-raised hover:text-fg"
          aria-label="Notificações"
        >
          <Bell className="h-5 w-5" strokeWidth={1.75} />
        </Link>
      </div>
    </header>
  )
}
