import Link from 'next/link'
import { PlusCircle, Store, UserRound } from 'lucide-react'

export function PublicHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-surface-border/80 bg-surface/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface-raised ring-1 ring-surface-border">
            <Store className="h-4 w-4 text-accent" strokeWidth={1.75} />
          </span>
          <span className="truncate text-sm font-semibold tracking-tight">
            Balcão Corporativo
          </span>
        </Link>

        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/meus-anuncios"
            className="inline-flex items-center gap-1.5 rounded-xl bg-surface-raised px-3 py-2 text-xs font-medium text-fg-muted ring-1 ring-surface-border transition hover:text-fg"
          >
            <UserRound className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Meus anúncios</span>
          </Link>
          <Link
            href="/anunciar"
            className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-3 py-2 text-xs font-medium text-white transition hover:bg-accent-muted"
          >
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            Anunciar
          </Link>
        </div>
      </div>
    </header>
  )
}
